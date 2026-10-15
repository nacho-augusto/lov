import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/admin/AuthCard";
import s from "@/components/admin/admin.module.css";
import { getPortalMembers } from "@/lib/portal/session";
import { portalSignIn } from "./actions";

export const metadata: Metadata = { title: "Entrar" };

const errors: Record<string, string> = {
  clave: "Correo o contraseña incorrectos.",
  espera: "Demasiados intentos seguidos. Espera un minuto y vuelve a probar.",
  "sin-ficha": "Esta cuenta no corresponde a ningún socio en activo. Si crees que es un error, avisa a la junta.",
};

// The club creates member accounts (alta with an email); members choose their password
// from the emailed link and sign in here.
export default async function PortalLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if ((await getPortalMembers())?.length) redirect("/socio");
  const { error } = await searchParams;

  return (
    <AuthCard
      title="Zona de socios"
      text="Tus cuotas, tu liga y las próximas salidas. Entra con el correo que tiene el club y tu contraseña."
      notice={error && errors[error] ? { tone: "error", text: errors[error] } : null}
    >
      <form action={portalSignIn} className={s.formStack}>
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
        <Link href="/cuenta/recuperar?destino=socio" className={s.linkButton}>
          ¿Has olvidado tu contraseña?
        </Link>
        <br />
        ¿Aún no tienes cuenta? Te la crea la junta al darte de alta con tu correo.
      </p>
    </AuthCard>
  );
}
