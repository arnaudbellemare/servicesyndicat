import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getLanguageFromHeader, emailTemplates } from "./i18n.ts";
import { sendEmail } from "./email-service.ts";

interface GrievanceAssignedPayload {
  type: "grievance_assigned";
  grievanceId: string;
  stewardName: string;
  scheduledAt: string;
  memberEmail: string;
  memberName: string;
  grievanceType: string;
}

type NotificationPayload = GrievanceAssignedPayload;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type"
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get preferred language from request headers
    const lang = getLanguageFromHeader(req);

    const payload = (await req.json()) as NotificationPayload;

    if (payload.type === "grievance_assigned") {
      const { grievanceId, stewardName, scheduledAt, memberEmail, memberName, grievanceType } = payload;

      // Update grievance
      const { data: updatedGrievance, error: updateError } = await supabase
        .from("grievances")
        .update({
          assigned_to: stewardName,
          status: "under_review",
          updated_at: new Date().toISOString()
        })
        .eq("id", grievanceId)
        .select("*")
        .single();

      if (updateError) {
        console.error("Failed to update grievance:", updateError);
        return new Response(
          JSON.stringify({ error: "Failed to update grievance" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Send email notification using configured provider
      const emailResult = await sendEmail({
        to: memberEmail,
        subject: emailTemplates.grievanceAssigned.subject(grievanceId, lang),
        text: emailTemplates.grievanceAssigned.body(
          memberName,
          grievanceType,
          stewardName,
          scheduledAt,
          lang
        ),
      });

      if (!emailResult.success) {
        console.error("[Email] Failed to send notification:", emailResult.error);
        // Don't fail the request - grievance was still assigned
      } else {
        console.log("[Email] Notification sent:", {
          to: memberEmail,
          provider: emailResult.provider,
          messageId: emailResult.messageId,
        });
      }

      return new Response(
        JSON.stringify({ 
          grievance: updatedGrievance, 
          emailSent: emailResult.success,
          emailProvider: emailResult.provider,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Unknown notification type" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Edge function error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
