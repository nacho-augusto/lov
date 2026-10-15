import Image from "next/image";
import { Contours } from "./marks";
import s from "./admin.module.css";

// Shared frame of the sign-in, password and reset pages (panel and member portal).
export function AuthCard({
  title,
  text,
  notice,
  children,
}: {
  title: string;
  text?: React.ReactNode;
  notice?: { tone: "ok" | "error"; text: React.ReactNode } | null;
  children: React.ReactNode;
}) {
  return (
    <div className={s.login}>
      <Contours className={s.contours} />
      <section className={s.loginCard} aria-labelledby="auth-title">
        <div className={s.loginLogo}>
          <Image src="/logo/logo-mark.png" alt="C.D. La Otra Vertiente" width={640} height={192} className={s.logoDay} priority />
          <Image src="/logo/logo-light.png" alt="" width={640} height={192} className={s.logoNight} priority />
        </div>
        <h1 id="auth-title" className={s.loginTitle}>
          {title}
        </h1>
        {text && <p className={s.loginText}>{text}</p>}
        {notice && (
          <p className={s.notice} data-tone={notice.tone} role={notice.tone === "ok" ? "status" : "alert"} style={{ textAlign: "left" }}>
            {notice.text}
          </p>
        )}
        <div style={{ textAlign: "left" }}>{children}</div>
      </section>
      <p className={s.loginFoot}>C.D. La Otra Vertiente · Rincón de la Victoria</p>
    </div>
  );
}
