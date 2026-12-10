"use server";

import { sendEmail } from "@/lib/email";

export type ContactState = { status: "idle" | "error" | "sent"; message?: string };

export async function sendContact(_state: ContactState, form: FormData): Promise<ContactState> {
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  if (form.get("website")) return { status: "sent" };
  if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !message || message.length > 5000) {
    return { status: "error", message: "Revisa tu nombre, correo y mensaje antes de enviarlo." };
  }
  const text = `Nombre: ${name}\nCorreo: ${email}\n\nMensaje:\n${message}`;
  const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const result = await sendEmail({ to: "info@clublaotravertiente.es", replyTo: email, subject: "Nuevo mensaje desde la web", text, html: `<div style="white-space:pre-wrap;font-family:sans-serif">${escaped}</div>` });
  return result.ok ? { status: "sent" } : { status: "error", message: "No hemos podido enviar tu mensaje. Inténtalo de nuevo o escríbenos a info@clublaotravertiente.es." };
}
