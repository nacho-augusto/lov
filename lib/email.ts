import "server-only";

// Transactional email through the Resend REST API (no SDK). Without RESEND_API_KEY,
// development prints the message to the server console instead; production fails.

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

export type SendResult = { ok: true } | { ok: false; error: string };

const DEFAULT_FROM = "La Otra Vertiente <club@bluchia.com>";

export async function sendEmail(message: EmailMessage): Promise<SendResult> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "development") {
      console.info(`[email:dev] to=${message.to} subject="${message.subject}"\n${message.text}`);
      return { ok: true };
    }
    console.error("[email] RESEND_API_KEY is not set");
    return { ok: false, error: "not-configured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || DEFAULT_FROM,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
      }),
    });
    if (!res.ok) {
      // Status and Resend's error name only: the body may echo the message.
      const body = (await res.json().catch(() => null)) as { name?: string } | null;
      console.error("[email] Resend rejected the message", res.status, body?.name);
      return { ok: false, error: "rejected" };
    }
    return { ok: true };
  } catch {
    console.error("[email] Resend request failed");
    return { ok: false, error: "network" };
  }
}

const escapeHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// One-button email in the club's colours (cream paper, sun orange). Inline styles only.
export function actionEmail({
  heading,
  paragraphs,
  button,
  url,
  footnote,
}: {
  heading: string;
  paragraphs: string[];
  button: string;
  url: string;
  footnote: string;
}): { html: string; text: string } {
  const p = paragraphs
    .map((t) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.55;color:#2b2925;">${escapeHtml(t)}</p>`)
    .join("");
  const html = `<!doctype html>
<html lang="es">
<body style="margin:0;padding:0;background:#fbfaf7;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbfaf7;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e7e5df;border-top:4px solid #f26b1d;">
        <tr><td style="padding:28px 28px 8px;font-family:Arial,Helvetica,sans-serif;">
          <p style="margin:0 0 18px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#75716a;font-weight:bold;">C.D. La Otra Vertiente</p>
          <h1 style="margin:0 0 18px;font-size:26px;line-height:1.1;text-transform:uppercase;color:#161412;">${escapeHtml(heading)}</h1>
          ${p}
          <p style="margin:24px 0;">
            <a href="${escapeHtml(url)}" style="display:inline-block;background:#f26b1d;color:#161412;font-weight:bold;font-size:15px;text-decoration:none;padding:13px 22px;">${escapeHtml(button)}</a>
          </p>
          <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#66625b;">Si el botón no funciona, copia este enlace en el navegador:<br><span style="word-break:break-all;color:#2b2925;">${escapeHtml(url)}</span></p>
          <p style="margin:16px 0 24px;font-size:13px;line-height:1.5;color:#66625b;">${escapeHtml(footnote)}</p>
        </td></tr>
      </table>
      <p style="margin:16px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#75716a;">C.D. La Otra Vertiente · Rincón de la Victoria</p>
    </td></tr>
  </table>
</body>
</html>`;
  const text = [heading, "", ...paragraphs.flatMap((t) => [t, ""]), `${button}: ${url}`, "", footnote, "", "C.D. La Otra Vertiente · Rincón de la Victoria"].join("\n");
  return { html, text };
}
