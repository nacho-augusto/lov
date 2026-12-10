import Image from "next/image";
import { sponsors, sponsorsIntro, techPartner, type Sponsor } from "@/content";
import { Reveal } from "./Reveal";
import styles from "./claro.module.css";
import { IconArrowUpRight, IconInstagram } from "./icons";

const current = sponsors.filter((s) => s.current);
const earlier = sponsors.filter((s) => !s.current);

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

function SponsorCard({ s }: { s: Sponsor }) {
  return (
    <div className={styles.sponsor}>
      {s.logo ? (
        <span
          className={`${styles.sponsorLogo} ${s.logo.dark ? styles.sponsorLogoDark : ""} ${s.logo.tile ? styles.sponsorLogoTile : ""}`}
        >
          {/* decorative: the name is printed right below the logo */}
          <Image src={s.logo.src} alt="" width={s.logo.width} height={s.logo.height} sizes="14rem" />
        </span>
      ) : (
        <span className={styles.sponsorName}>{s.name}</span>
      )}
      <span className="flex flex-col gap-2">
        {s.logo && <span className={styles.sponsorCaption}>{s.name}</span>}
        {(s.website || s.instagram) && (
          <span className={styles.sponsorLinks}>
            {s.website && (
              <a href={s.website} target="_blank" rel="noopener noreferrer" aria-label={`Web de ${s.name}`}>
                {host(s.website)}
                <IconArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {s.instagram && (
              <a
                href={`https://www.instagram.com/${s.instagram}/`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram de ${s.name}`}
              >
                <IconInstagram className="h-3.5 w-3.5" />@{s.instagram}
              </a>
            )}
          </span>
        )}
      </span>
    </div>
  );
}

export function ClaroSponsors() {
  return (
    <section aria-labelledby="claro-sponsors-title" className={`${styles.container} py-[clamp(4.5rem,12vh,8rem)] ${styles.deferPaint} ${styles.cvSponsors}`}>
      <Reveal className="flex flex-col gap-3 md:flex-row md:items-baseline md:justify-between">
        <h2 id="claro-sponsors-title" className={`${styles.display} text-[clamp(2rem,3.4vw,3rem)]`}>
          {sponsorsIntro}
        </h2>
        <p className="text-[0.9rem] text-[var(--c-stone)]">Patrocinadores y colaboradores de la temporada 2026</p>
      </Reveal>

      <Reveal delay={60}>
        <a href={techPartner.url} target="_blank" rel="noopener noreferrer" className={styles.partner}>
          <Image
            src={techPartner.logo.lockupTeal}
            alt={techPartner.name}
            width={587}
            height={621}
            className={styles.partnerLogo}
          />
          <span className="flex flex-col gap-3">
            <span className={`${styles.eyebrow} ${styles.partnerRole}`}>{techPartner.role}</span>
            <span className={`${styles.display} ${styles.partnerName}`}>{techPartner.name}</span>
            <span className="max-w-xl text-[1.02rem] leading-relaxed text-[var(--c-ink-soft)]">{techPartner.blurb}</span>
            <span className={styles.partnerLink}>
              {host(techPartner.url)}
              <IconArrowUpRight className="h-4 w-4" />
            </span>
          </span>
        </a>
      </Reveal>

      <ul className={styles.sponsorGrid}>
        {current.map((s, i) => (
          <li key={s.name}>
            <Reveal delay={i * 60} className="h-full">
              <SponsorCard s={s} />
            </Reveal>
          </li>
        ))}
      </ul>

      <Reveal>
        <h3 className={`${styles.eyebrow} mt-14 text-[var(--c-stone)]`}>También nos han acompañado</h3>
      </Reveal>
      <ul className={`${styles.sponsorGrid} ${styles.sponsorGridCompact}`}>
        {earlier.map((s, i) => (
          <li key={s.name}>
            <Reveal delay={i * 40} className="h-full">
              <SponsorCard s={s} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
