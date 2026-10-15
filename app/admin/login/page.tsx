import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/admin/AuthCard";
import s from "@/components/admin/admin.module.css";
import { getAdmin } from "@/lib/admin/session";
import { signIn } from "./actions";

export const metadata: Metadata = { title: "Entrar" };

const errors: Record<string, string> = {
  clave: "Correo o contraseña incorrectos.",
  espera: "Demasiados intentos seguidos. Espera un minuto y vuelve a probar.",
};

// Invitation only: there is deliberately no "create account" path.
export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getAdmin()) redirect("/admin");
  const { error } = await searchParams;

  return (
    <AuthCard
      title="Panel de la junta"
      text="Acceso solo por invitación. Si eres de la junta y no tienes cuenta, pídesela a otro administrador."
      notice={error && errors[error] ? { tone: "error", text: errors[error] } : null}
    >
      <form action={signIn} className={s.formStack}>
        <label className={s.field}>
          <span>Correo electrónico</span>
          <input name="email" type="email" required autoComplete="username" placeholder="tu@correo.com" className={s.input} />
        </label>
        <label className={s.field}>
          <span>Contraseña</span>
          <input name="password" type="password" required autoComplete="current-password" className={s.input} />
        </label>
        <button type="submit" className={s.primaryButton}>
          Entrar
        </button>
      </form>
      <p className={s.blockMeta} style={{ marginTop: 18, textAlign: "center" }}>
        <Link href="/cuenta/recuperar?destino=admin" className={s.linkButton}>
          ¿Has olvidado tu contraseña?
        </Link>
      </p>
    </AuthCard>
  );
}
