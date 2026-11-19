const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type"
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

async function proxyJsonRequest(url: string, method: string, body: unknown, authHeader?: string | null) {
  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(authHeader ? { Authorization: authHeader } : {})
    },
    body: method === "GET" ? undefined : JSON.stringify(body)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return json({ error: data?.error ?? `Proxy request failed (${response.status})` }, response.status);
  }
  return json(data);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const { action, payload } = await req.json().catch(() => ({ action: "", payload: {} }));
  const authHeader = req.headers.get("Authorization");

  if (action === "payment_link") {
    const baseUrl = Deno.env.get("PAYMENT_API_URL");
    if (!baseUrl) return json({ error: "PAYMENT_API_URL not configured" }, 501);
    return proxyJsonRequest(baseUrl, "POST", payload, authHeader);
  }

  if (action === "pad_setup") {
    const baseUrl = Deno.env.get("PAD_API_URL");
    if (!baseUrl) return json({ error: "PAD_API_URL not configured" }, 501);
    return proxyJsonRequest(baseUrl, "POST", payload, authHeader);
  }

  if (action === "send_email") {
    const baseUrl = Deno.env.get("EMAIL_API_URL");
    if (!baseUrl) return json({ error: "EMAIL_API_URL not configured" }, 501);
    return proxyJsonRequest(baseUrl, "POST", payload, authHeader);
  }

  return json({ error: "Unknown action" }, 400);
});
