import "server-only";
import { createClient } from "@supabase/supabase-js";
import { actionEmail, sendEmail, type SendResult } from "@/lib/email";

// Accounts exist only through the club: an admin invitation or a member's file with an
// email. The person gets a one-time link to /cuenta/clave, where they choose their
// password; the same page handles password resets.

export type Destino = "admin" | "socio";
export type AccessReason = "invite" | "reset";

// The link must point at our own origin, never one derived from the request.
function originFor(destino: Destino) {
  const configured = destino === "socio" ? process.env.PORTAL_ORIGIN || process.env.ADMIN_ORIGIN : process.env.ADMIN_ORIGIN;
  if (configured) return configured.replace(/\/$/, "");
  if (process.env.NODE_ENV === "production") throw new Error("ADMIN_ORIGIN / PORTAL_ORIGIN is not set");
  return "http://localhost:3000";
}

function authAdmin() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return null;
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).auth.admin;
}

const isEmail = (v: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);

// Creates the account if needed and emails the link. For a reset, an address without
// an account gets nothing, but the caller answers the same either way.
export async function sendAccessEmail({
  email,
  name,
  destino,
  reason,
}: {
  email: string;
  name?: string | null;
  destino: Destino;
  reason: AccessReason;
}): Promise<SendResult> {
  const address = email.trim().toLowerCase();
  if (!isEmail(address)) return { ok: false, error: "email" };
  const admin = authAdmin();
  if (!admin) {
    console.error("[accounts] SUPABASE_SECRET_KEY is not set");
    return { ok: false, error: "not-configured" };
  }

  // A new account is created by an invite link, but the token we send is always a
  // recovery one: verifying an invite token leaves the account with a password set,
  // which older versions of claim_invitation (before 0012) refuse.
  if (reason === "invite") {
    const { error } = await admin.generateLink({ type: "invite", email: address, options: { data: name ? { full_name: name } : undefined } });
    if (error && error.code !== "email_exists" && !/already been registered/i.test(error.message)) {
      console.error("[accounts] account creation failed", error.code, error.status);
      return { ok: false, error: "link" };
    }
  }
  const { data, error } = await admin.generateLink({ type: "recovery", email: address });
  if (error) {
    if (reason === "reset") return { ok: true }; // no account: say nothing
    console.error("[accounts] recovery link failed", error.code, error.status);
    return { ok: false, error: "link" };
  }
  const hashed = data.properties.hashed_token;

  const params = new URLSearchParams({ token_hash: hashed, type: "recovery", destino });
  if (reason === "invite") params.set("alta", "1");
  const url = `${originFor(destino)}/cuenta/clave?${params}`;
  const where = destino === "admin" ? "el panel de la junta" : "la zona de socios";
  const hello = name ? `Hola, ${name.split(" ")[0]}:` : "Hola:";
  const footnote =
    "El enlace sirve una sola vez y caduca en unas horas. Si caduca, entra en la página de acceso y pulsa «¿Has olvidado tu contraseña?» para pedir otro.";

  const content =
    reason === "reset"
      ? actionEmail({
          heading: "Cambia tu contraseña",
          paragraphs: [hello, `Hemos recibido una petición para cambiar la contraseña de tu cuenta del club (${where}). Si no has sido tú, ignora este correo: tu contraseña sigue igual.`],
          button: "Elegir contraseña nueva",
          url,
          footnote,
        })
      : actionEmail({
          heading: destino === "admin" ? "Tu acceso al panel de la junta" : "Tu cuenta de socio",
          paragraphs: [
            hello,
            destino === "admin"
              ? "Te han dado acceso al panel de la junta de La Otra Vertiente. Elige tu contraseña y ya podrás entrar con este correo."
              : "Ya tienes cuenta en la zona de socios de La Otra Vertiente: tus cuotas, tu liga y las próximas salidas. Elige tu contraseña y entra con este correo.",
          ],
          button: "Elegir mi contraseña",
          url,
          footnote,
        });

  return sendEmail({
    to: address,
    subject: reason === "reset" ? "Cambia tu contraseña · La Otra Vertiente" : destino === "admin" ? "Tu acceso al panel · La Otra Vertiente" : "Tu cuenta de socio · La Otra Vertiente",
    ...content,
  });
}
