"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Email + password. Member accounts are created by the club (alta with an email), so
// there is no sign-up; an account without an active member file is signed out again.
export async function portalSignIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/socio/entrar?error=clave");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/socio/entrar?error=${error.status === 429 ? "espera" : "clave"}`);

  const { data: members } = await supabase.rpc("portal_me");
  if (!members?.length) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/socio/entrar?error=sin-ficha");
  }
  redirect("/socio");
}
