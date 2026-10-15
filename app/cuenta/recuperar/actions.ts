"use server";

import { redirect } from "next/navigation";
import { sendAccessEmail, type Destino } from "@/lib/accounts";

// Best-effort throttle per address (per server instance): one reset email a minute.
const lastSent = new Map<string, number>();

// Always answers the same, so the form doesn't reveal who has an account.
export async function requestReset(formData: FormData) {
  const destino: Destino = formData.get("destino") === "admin" ? "admin" : "socio";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) redirect(`/cuenta/recuperar?destino=${destino}&error=correo`);

  const now = Date.now();
  if (now - (lastSent.get(email) ?? 0) > 60_000) {
    lastSent.set(email, now);
    const result = await sendAccessEmail({ email, destino, reason: "reset" });
    if (!result.ok) console.error("[accounts] reset email failed", result.error);
  }
  redirect(`/cuenta/recuperar?destino=${destino}&enviado=1`);
}
