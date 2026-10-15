import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/admin/AuthCard";
import s from "@/components/admin/admin.module.css";
import { requestReset } from "./actions";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default async function RecoverPassword({
  searchParams,
}: {
  searchParams: Promise<{ destino?: string; enviado?: string; error?: string }>;
}) {
  const { destino: rawDestino, enviado, error } = await searchParams;
  const destino = rawDestino === "admin" ? "admin" : "socio";
  const loginHref = destino === "admin" ? "/admin/login" : "/socio/entrar";

  return (
    <AuthCard
      title="¿Has olvidado tu contraseña?"
      text="Escribe el correo con el que entras y te mandamos un enlace para elegir una nueva."
      notice={
        enviado
          ? { tone: "ok", text: "Si hay una cuenta con ese correo, te acabamos de enviar un enlace. Mira también en la carpeta de spam." }
          : error === "correo"
            ? { tone: "error", text: "Ese correo no parece válido." }
            : null
      }
    >
      <form action={requestReset} className={s.formStack}>
        <input type="hidden" name="destino" value={destino} />
        <label className={s.field}>
          <span>Correo electrónico</span>
          <input name="email" type="email" required autoComplete="email" placeholder="tu@correo.com" className={s.input} />
        </label>
        <button type="submit" className={s.primaryButton}>
          Enviar enlace
        </button>
      </form>
      <p className={s.blockMeta} style={{ marginTop: 18, textAlign: "center" }}>
        <Link href={loginHref} className={s.linkButton}>
          Volver a entrar
        </Link>
      </p>
    </AuthCard>
  );
}
