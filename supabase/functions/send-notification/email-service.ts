// Email service integration for edge function
// Supports multiple providers: SendGrid, AWS SES, Mailgun, Postmark

export interface EmailPayload {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface EmailProvider {
  send(payload: EmailPayload): Promise<{ success: boolean; messageId?: string; error?: string }>;
}

// SendGrid provider
class SendGridProvider implements EmailProvider {
  constructor(private apiKey: string) {}

  async send(payload: EmailPayload): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: payload.to }] }],
        from: { email: Deno.env.get("EMAIL_FROM") || "noreply@syndicat.ca" },
        subject: payload.subject,
        content: [
          { type: "text/plain", value: payload.text },
          ...(payload.html ? [{ type: "text/html", value: payload.html }] : []),
        ],
      }),
    });

    if (response.ok) {
      return { success: true, messageId: response.headers.get("X-Message-Id") || undefined };
    }
    const error = await response.text();
    return { success: false, error };
  }
}

// AWS SES provider
class AWSSESProvider implements EmailProvider {
  constructor(
    private accessKeyId: string,
    private secretAccessKey: string,
    private region: string
  ) {}

  async send(payload: EmailPayload): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const credentials = btoa(`${this.accessKeyId}:${this.secretAccessKey}`);
    const response = await fetch(`https://email.${this.region}.amazonaws.com/`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        Action: "SendEmail",
        Source: Deno.env.get("EMAIL_FROM") || "noreply@syndicat.ca",
        "Destination.ToAddresses.member.1": payload.to,
        "Message.Subject.Data": payload.subject,
        "Message.Body.Text.Data": payload.text,
        ...(payload.html ? { "Message.Body.Html.Data": payload.html } : {}),
      }),
    });

    if (response.ok) {
      const text = await response.text();
      const match = text.match(/<MessageId>(.+?)<\/MessageId>/);
      return { success: true, messageId: match?.[1] };
    }
    const error = await response.text();
    return { success: false, error };
  }
}

// Mailgun provider
class MailgunProvider implements EmailProvider {
  constructor(private apiKey: string, private domain: string) {}

  async send(payload: EmailPayload): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const response = await fetch(`https://api.mailgun.net/v3/${this.domain}/messages`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${btoa(`api:${this.apiKey}`)}`,
      },
      body: new URLSearchParams({
        from: Deno.env.get("EMAIL_FROM") || `noreply@${this.domain}`,
        to: payload.to,
        subject: payload.subject,
        text: payload.text,
        ...(payload.html ? { html: payload.html } : {}),
      }),
    });

    if (response.ok) {
      const data = await response.json();
      return { success: true, messageId: data.id };
    }
    const error = await response.text();
    return { success: false, error };
  }
}

// Postmark provider
class PostmarkProvider implements EmailProvider {
  constructor(private serverToken: string) {}

  async send(payload: EmailPayload): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const response = await fetch("https://api.postmarkapp.com/email", {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "X-Postmark-Server-Token": this.serverToken,
      },
      body: JSON.stringify({
        From: Deno.env.get("EMAIL_FROM") || "noreply@syndicat.ca",
        To: payload.to,
        Subject: payload.subject,
        TextBody: payload.text,
        HtmlBody: payload.html,
        MessageStream: "outbound",
      }),
    });

    if (response.ok) {
      const data = await response.json();
      return { success: true, messageId: data.MessageID };
    }
    const error = await response.text();
    return { success: false, error };
  }
}

// Factory to create email provider based on env config
export function createEmailProvider(): EmailProvider | null {
  const provider = Deno.env.get("EMAIL_PROVIDER")?.toLowerCase();

  switch (provider) {
    case "sendgrid": {
      const apiKey = Deno.env.get("SENDGRID_API_KEY");
      if (!apiKey) throw new Error("SENDGRID_API_KEY not set");
      return new SendGridProvider(apiKey);
    }
    case "ses":
    case "aws": {
      const accessKeyId = Deno.env.get("AWS_ACCESS_KEY_ID");
      const secretAccessKey = Deno.env.get("AWS_SECRET_ACCESS_KEY");
      const region = Deno.env.get("AWS_REGION") || "us-east-1";
      if (!accessKeyId || !secretAccessKey) {
        throw new Error("AWS credentials not set");
      }
      return new AWSSESProvider(accessKeyId, secretAccessKey, region);
    }
    case "mailgun": {
      const apiKey = Deno.env.get("MAILGUN_API_KEY");
      const domain = Deno.env.get("MAILGUN_DOMAIN");
      if (!apiKey || !domain) throw new Error("Mailgun credentials not set");
      return new MailgunProvider(apiKey, domain);
    }
    case "postmark": {
      const serverToken = Deno.env.get("POSTMARK_SERVER_TOKEN");
      if (!serverToken) throw new Error("POSTMARK_SERVER_TOKEN not set");
      return new PostmarkProvider(serverToken);
    }
    default:
      console.warn("[Email] No EMAIL_PROVIDER configured, using console fallback");
      return null;
  }
}

// Send email with fallback to console logging
export async function sendEmail(payload: EmailPayload): Promise<{ 
  success: boolean; 
  messageId?: string; 
  provider?: string;
  error?: string;
}> {
  try {
    const provider = createEmailProvider();
    
    if (!provider) {
      // Fallback: log to console (for development)
      console.log("[Email] Would send email:", payload);
      return { success: true, provider: "console" };
    }

    const result = await provider.send(payload);
    return { ...result, provider: Deno.env.get("EMAIL_PROVIDER") || "unknown" };
  } catch (error) {
    console.error("[Email] Failed to send:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Unknown error" 
    };
  }
}
