import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/admin/AuthCard";
import s from "@/components/admin/admin.module.css";
import { setPassword } from "./actions";

export const metadata: Metadata = { title: "Elige tu contraseña" };

const errors: Record<string, string> = {
  corta: "La contraseña tiene que tener al menos 10 caracteres.",
  distintas: "Las dos contraseñas no coinciden.",
  debil: "Esa contraseña es demasiado fácil de adivinar. Prueba con otra más larga.",
  igual: "Esa ya es tu contraseña. Elige una distinta.",
  guardar: "No se ha podido guardar la contraseña. Inténtalo de nuevo.",
  enlace: "Este enlace ha caducado o ya se usó.",
};

// Landing page of the emailed link. Shows the form only: the token is checked when the
// form is sent, never on page load.
export default async function ChoosePassword({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string; destino?: string; alta?: string; sesion?: string; error?: string }>;
}) {
  const { token_hash: tokenHash, type, destino: rawDestino, alta, sesion, error } = await searchParams;
  const destino = rawDestino === "admin" ? "admin" : "socio";
  // New accounts arrive with ?alta=1; the token type itself is recovery for both.
  const isReset = alta !== "1";
  const tokenType = type === "invite" ? "invite" : "recovery";
  const canSubmit = Boolean(tokenHash) || sesion === "1";
  const recover = `/cuenta/recuperar?destino=${destino}`;

  if (!canSubmit || error === "enlace") {
    return (
      <AuthCard
        title="Enlace no válido"
        text="Este enlace ha caducado o ya se usó. Pide uno nuevo y te lo mandamos al correo."
      >
        <Link href={recover} className={s.primaryButton} style={{ width: "100%" }}>
          Pedir un enlace nuevo
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={isReset ? "Contraseña nueva" : "Elige tu contraseña"}
      text={
        isReset
          ? "Escribe tu contraseña nueva. Después entrarás directamente."
          : "Con esta contraseña y tu correo entrarás a partir de ahora."
      }
      notice={error && errors[error] ? { tone: "error", text: errors[error] } : null}
    >
      <form action={setPassword} className={s.formStack}>
        {tokenHash && <input type="hidden" name="token_hash" value={tokenHash} />}
        <input type="hidden" name="type" value={tokenType} />
        {!isReset && <input type="hidden" name="alta" value="1" />}
        <input type="hidden" name="destino" value={destino} />
        <label className={s.field}>
          <span>Contraseña nueva</span>
          <input name="password" type="password" required minLength={10} autoComplete="new-password" className={s.input} />
        </label>
        <label className={s.field}>
          <span>Repite la contraseña</span>
          <input name="repeat" type="password" required minLength={10} autoComplete="new-password" className={s.input} />
        </label>
        <p className={s.blockMeta} style={{ margin: 0 }}>Al menos 10 caracteres. Una frase corta es fácil de recordar y difícil de adivinar.</p>
        <button type="submit" className={s.primaryButton}>
          Guardar y entrar
        </button>
      </form>
    </AuthCard>
  );
}
