"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Email + password. Accounts only exist through an invitation, so there is no sign-up
// path; a valid account that isn't an active admin is signed out again.
export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/admin/login?error=clave");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/admin/login?error=${error.status === 429 ? "espera" : "clave"}`);

  // True only for an active admin (a password session can't claim invitations).
  const { data: isAdmin } = await supabase.rpc("claim_invitation");
  if (!isAdmin) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/admin/sin-acceso");
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  // Local scope: leaving the panel must not sign the user out of other apps sharing this auth.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}
