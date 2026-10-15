"use client";

import { scrollToId } from "@/lib/scroll";
import styles from "./claro.module.css";
import { IconArrow, IconCommunity, IconCompass, IconMountain } from "./icons";

const FEATURES = [
  { icon: IconMountain, title: "Montaña", text: "Rutas guiadas" },
  { icon: IconCommunity, title: "Comunidad", text: "Personas afines" },
  { icon: IconCompass, title: "Experiencias", text: "Todo el año" },
];

/** Claro's opening copy: headline, lead, join button and the three features. */
export function HeroCopy({ titleId }: { titleId: string }) {
  return (
    <>
      <p className={`${styles.eyebrow} text-[var(--c-ink)]`}>Un club para explorar</p>
      <h1 id={titleId} className={`${styles.display} ${styles.heroTitle}`}>
        Otra forma
        <br />
        de vivir
        <br />
        la naturaleza.
      </h1>
      <p className={styles.heroLead}>
        Rutas, aventura y comunidad para descubrir la montaña desde otra perspectiva.
      </p>
      <div className="mt-8 md:mt-10">
        <button type="button" onClick={() => scrollToId("unete", -20)} className={styles.pill}>
          Únete al club
          <IconArrow className="h-5 w-5" />
        </button>
      </div>
      <ul className={styles.featureRow}>
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-3">
            <Icon className="h-8 w-9 shrink-0" />
            <span className="leading-tight">
              <span className="block text-[0.8rem] font-semibold uppercase tracking-[0.08em]">{title}</span>
              <span className="block text-[0.85rem] text-[var(--c-ink-soft)]">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
