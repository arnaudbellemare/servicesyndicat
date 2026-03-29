import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { assertUnionNotificationStaff, ForbiddenError } from "./authz.ts";
import {
  emailTemplates,
  getLanguageFromHeader,
  grievanceCategoryLabel,
} from "./i18n.ts";
import { sendEmail } from "./email-service.ts";
import { enforceRateLimitKey } from "./dbRateLimit.ts";
import { getClientIp } from "./rateLimit.ts";

interface GrievanceAssignedPayload {
  type: "grievance_assigned";
  grievanceId: string;
  stewardName: string;
  scheduledAt: string;
}

interface RequestAssignedPayload {
  type: "request_assigned";
  requestId: string;
  assignedTo: string;
  scheduledAt: string;
}

type NotificationPayload = GrievanceAssignedPayload | RequestAssignedPayload;

function isSafeId(id: unknown): id is string {
  return typeof id === "string" && id.length > 0 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin");
  const raw = Deno.env.get("NOTIFICATION_CORS_ORIGINS");
  const list = raw
    ? raw.split(",").map((s) => s.trim()).filter(Boolean)
    : ["*"];
  let allowOrigin = "null";
  if (list.includes("*")) {
    allowOrigin = "*";
  } else if (origin && list.includes(origin)) {
    allowOrigin = origin;
  }
  const headers: Record<string, string> = {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Content-Type": "application/json",
  };
  if (allowOrigin !== "*") {
    headers["Vary"] = "Origin";
  }
  return headers;
}

function json(
  body: Record<string, unknown>,
  status: number,
  req: Request,
): Response {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders(req) });
}

function tooManyRequests(retryAfterSec: number, req: Request): Response {
  return new Response(JSON.stringify({ error: "Too many requests" }), {
    status: 429,
    headers: {
      ...corsHeaders(req),
      "Retry-After": String(retryAfterSec),
    },
  });
}

function isRlsOrForbidden(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { code?: string; message?: string; details?: string };
  const msg = `${e.message ?? ""} ${e.details ?? ""}`.toLowerCase();
  return (
    e.code === "42501"
    || e.code === "PGRST301"
    || msg.includes("permission denied")
    || msg.includes("row-level security")
  );
}

async function resolveRequestRecipient(
  // deno-lint-ignore no-explicit-any
  admin: any,
  request: {
    submitted_by_co_owner_id: string | null;
    submitted_by_tenant_id: string | null;
  },
): Promise<{ to: string; name: string } | null> {
  if (request.submitted_by_co_owner_id) {
    const { data } = await admin
      .from("co_owners")
      .select("email, first_name, last_name")
      .eq("id", request.submitted_by_co_owner_id)
      .maybeSingle();
    if (data?.email) {
      const name = [data.first_name, data.last_name].filter(Boolean).join(" ").trim() || "Owner";
      return { to: data.email, name };
    }
  }
  if (request.submitted_by_tenant_id) {
    const { data } = await admin
      .from("tenants")
      .select("email, first_name, last_name")
      .eq("id", request.submitted_by_tenant_id)
      .maybeSingle();
    if (data?.email) {
      const name = [data.first_name, data.last_name].filter(Boolean).join(" ").trim() || "Tenant";
      return { to: data.email, name };
    }
  }
  return null;
}

Deno.serve(async (req) => {
  const c = corsHeaders(req);
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: c });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    if (!supabaseUrl || !serviceKey || !anonKey) {
      return json({ error: "Server misconfigured" }, 500, req);
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json({ error: "Unauthorized" }, 401, req);
    }
    const jwt = authHeader.slice(7);

    const admin = createClient(supabaseUrl, serviceKey);
    const { data: userData, error: authErr } = await admin.auth.getUser(jwt);
    if (authErr || !userData.user) {
      return json({ error: "Unauthorized" }, 401, req);
    }
    const user = userData.user;

    const ip = getClientIp(req);
    const windowMs = Number(Deno.env.get("NOTIFICATION_RATE_WINDOW_MS")) || 60_000;
    const maxUser = Number(Deno.env.get("NOTIFICATION_RATE_MAX")) || 30;
    const maxIp = Number(Deno.env.get("NOTIFICATION_RATE_IP_MAX")) || 120;

    const rlUser = await enforceRateLimitKey(admin, `notify:user:${user.id}`, {
      windowMs,
      max: maxUser,
    });
    if (!rlUser.ok) return tooManyRequests(rlUser.retryAfterSec, req);

    const rlIp = await enforceRateLimitKey(admin, `notify:ip:${ip}`, {
      windowMs,
      max: maxIp,
    });
    if (!rlIp.ok) return tooManyRequests(rlIp.retryAfterSec, req);

    const userSb = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const lang = getLanguageFromHeader(req);
    const payload = (await req.json()) as NotificationPayload;

    if (payload.type === "grievance_assigned") {
      if (!isSafeId(payload.grievanceId)) {
        return json({ error: "Invalid grievance id" }, 400, req);
      }
      assertUnionNotificationStaff(user);

      const { data: row, error: fetchErr } = await userSb
        .from("grievances")
        .select("id, member_email, member_name, category, title, status")
        .eq("id", payload.grievanceId)
        .maybeSingle();

      if (fetchErr && isRlsOrForbidden(fetchErr)) {
        return json({ error: "Forbidden" }, 403, req);
      }
      if (fetchErr || !row) {
        return json({ error: "Not found" }, 404, req);
      }

      const { data: updatedGrievance, error: updateError } = await userSb
        .from("grievances")
        .update({
          assigned_to: payload.stewardName,
          status: "under_review",
          updated_at: new Date().toISOString(),
        })
        .eq("id", payload.grievanceId)
        .select("id, title, status, priority, category, member_name, member_email, assigned_to, updated_at")
        .single();

      if (updateError) {
        if (isRlsOrForbidden(updateError)) {
          return json({ error: "Forbidden" }, 403, req);
        }
        console.error("Failed to update grievance:", updateError.code);
        return json({ error: "Failed to update grievance" }, 500, req);
      }

      const memberEmail = row.member_email?.trim();
      if (!memberEmail) {
        return json({
          grievance: updatedGrievance,
          emailSent: false,
          warning: "No member email on file",
        }, 200, req);
      }

      const grievanceType = grievanceCategoryLabel(String(row.category), lang);
      const emailResult = await sendEmail({
        to: memberEmail,
        subject: emailTemplates.grievanceAssigned.subject(payload.grievanceId, lang),
        text: emailTemplates.grievanceAssigned.body(
          row.member_name,
          grievanceType,
          payload.stewardName,
          payload.scheduledAt,
          lang,
        ),
      });

      if (emailResult.success) {
        console.log("[Email] Grievance notification sent", { provider: emailResult.provider, messageId: emailResult.messageId });
      } else {
        console.error("[Email] Grievance notification failed:", String(emailResult.error).slice(0, 200));
      }

      return new Response(
        JSON.stringify({
          grievance: updatedGrievance,
          emailSent: emailResult.success,
          emailProvider: emailResult.provider,
        }),
        { headers: c },
      );
    }

    if (payload.type === "request_assigned") {
      if (!isSafeId(payload.requestId)) {
        return json({ error: "Invalid request id" }, 400, req);
      }
      assertUnionNotificationStaff(user);

      const { data: requestRow, error: reqFetchErr } = await userSb
        .from("requests")
        .select(
          "id, building_id, category, subject, submitted_by_co_owner_id, submitted_by_tenant_id, status",
        )
        .eq("id", payload.requestId)
        .maybeSingle();

      if (reqFetchErr && isRlsOrForbidden(reqFetchErr)) {
        return json({ error: "Forbidden" }, 403, req);
      }
      if (reqFetchErr || !requestRow) {
        return json({ error: "Not found" }, 404, req);
      }

      const { data: updatedRequest, error: updateErr } = await userSb
        .from("requests")
        .update({
          assigned_to: payload.assignedTo,
          status: "assigned",
          updated_at: new Date().toISOString(),
        })
        .eq("id", payload.requestId)
        .select("id, building_id, unit_id, category, subject, status, assigned_to, updated_at")
        .single();

      if (updateErr) {
        if (isRlsOrForbidden(updateErr)) {
          return json({ error: "Forbidden" }, 403, req);
        }
        console.error("Failed to update request:", updateErr.code);
        return json({ error: "Failed to update request" }, 500, req);
      }

      const recipient = await resolveRequestRecipient(admin, requestRow);
      if (!recipient) {
        return new Response(
          JSON.stringify({
            request: updatedRequest,
            emailSent: false,
            warning: "No submitter email on file",
          }),
          { headers: c },
        );
      }

      const categoryLabel = String(requestRow.category).replace(/_/g, " ");
      const emailResult = await sendEmail({
        to: recipient.to,
        subject: emailTemplates.requestAssigned.subject(payload.requestId, lang),
        text: emailTemplates.requestAssigned.body(
          recipient.name,
          categoryLabel,
          payload.assignedTo,
          payload.scheduledAt,
          lang,
        ),
      });

      if (emailResult.success) {
        console.log("[Email] Request notification sent", { provider: emailResult.provider, messageId: emailResult.messageId });
      } else {
        console.error("[Email] Request notification failed:", String(emailResult.error).slice(0, 200));
      }

      return new Response(
        JSON.stringify({
          request: updatedRequest,
          emailSent: emailResult.success,
          emailProvider: emailResult.provider,
        }),
        { headers: c },
      );
    }

    return json({ error: "Unknown notification type" }, 400, req);
  } catch (e) {
    if (e instanceof ForbiddenError) {
      return json({ error: e.message }, 403, req);
    }
    console.error("Edge function error:", e);
    return json({ error: "Internal server error" }, 500, req);
  }
});
