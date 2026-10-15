"use server";

import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { Destino } from "@/lib/accounts";
import { createClient } from "@/lib/supabase/server";

// Mirrored in the form's minLength (page.tsx).
const MIN_PASSWORD = 10;

// Chooses the password from an emailed link (new account or reset). The token is only
// spent here, on submit, so link scanners that open the page can't burn it.
export async function setPassword(formData: FormData) {
  const tokenHash = String(formData.get("token_hash") ?? "");
  const type: EmailOtpType = formData.get("type") === "invite" ? "invite" : "recovery";
  const destino: Destino = formData.get("destino") === "admin" ? "admin" : "socio";
  const password = String(formData.get("password") ?? "");
  const repeat = String(formData.get("repeat") ?? "");

  const again = (error: string, keepToken: boolean): never => {
    const q = new URLSearchParams({ destino, error });
    if (formData.get("alta") === "1") q.set("alta", "1");
    if (keepToken && tokenHash) {
      q.set("token_hash", tokenHash);
      q.set("type", type);
    } else {
      q.set("sesion", "1");
    }
    redirect(`/cuenta/clave?${q}`);
  };

  // Check the password before spending the link.
  if (password.length < MIN_PASSWORD) again("corta", true);
  if (password !== repeat) again("distintas", true);

  const supabase = await createClient();
  if (tokenHash) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) redirect(`/cuenta/clave?destino=${destino}&error=enlace`);
  } else {
    // Second attempt after a rejected password: only a session that was just opened by
    // an emailed link (amr "otp") may set a password without the old one.
    const { data } = await supabase.auth.getClaims();
    const amr = (data?.claims?.amr ?? []) as ({ method: string } | string)[];
    const fromLink = amr.some((e) => (typeof e === "string" ? e : e.method) === "otp");
    if (!fromLink) redirect(`/cuenta/clave?destino=${destino}&error=enlace`);
  }

  // Claim a pending admin invitation while the session still proves the mailbox
  // (the claim also clears any earlier password), then set the chosen one.
  if (destino === "admin") await supabase.rpc("claim_invitation");

  const { error: pwError } = await supabase.auth.updateUser({ password });
  if (pwError) {
    again(pwError.code === "weak_password" ? "debil" : pwError.code === "same_password" ? "igual" : "guardar", false);
  }

  if (destino === "admin") {
    const { data: isAdmin } = await supabase.rpc("claim_invitation");
    if (!isAdmin) {
      await supabase.auth.signOut({ scope: "local" });
      redirect("/admin/sin-acceso");
    }
    redirect("/admin");
  }
  const { data: members } = await supabase.rpc("portal_me");
  if (!members?.length) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/socio/entrar?error=sin-ficha");
  }
  redirect("/socio");
}
