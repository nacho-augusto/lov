"use client";

import { getImageProps } from "next/image";
import { useRef } from "react";
import { HeroCopy } from "@/components/claro/HeroCopy";
import claro from "@/components/claro/claro.module.css";
import { gsap, useGSAP } from "@/lib/gsap";
import styles from "./prueba.module.css";

// Hora Dorada's footage of four club runners, scrubbed by the scroll under Claro's copy.
const DIR = "/heroes/hora-dorada";
// Usable footage: the lettering on the shirts holds until ~3.2 s of the generated clip.
const DURATION = 3.2;
const FPS = 24;

function posterSources() {
  const common = { alt: "", sizes: "100vw", quality: 85, loading: "eager" as const };
  const desktop = getImageProps({ ...common, src: `${DIR}/poster.jpg`, width: 1920, height: 1080 }).props;
  const portrait = getImageProps({ ...common, src: `${DIR}/poster-portrait.jpg`, width: 608, height: 1080 }).props;
  return { desktop, portrait };
}

export function PruebaHero() {
  const trackRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const { desktop, portrait } = posterSources();

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      const video = videoRef.current;
      let target = 0;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: trackRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            // the clip runs to the end while the club's cloud bank rises over it
            target = self.progress * DURATION;
          },
        },
      });
      tl.to(copyRef.current, { y: -70, autoAlpha: 0, ease: "power1.in", duration: 0.3 }, 0.02)
        .to(scrimRef.current, { autoAlpha: 0, duration: 0.34 }, 0.04)
        .to(hintRef.current, { autoAlpha: 0, duration: 0.08 }, 0)
        // keep the timeline one unit long so the positions above are shares of the scroll
        .set({}, {}, 1);

      if (!video) return;
      // Prime the decoder: some browsers (iOS) only paint seeked frames after a play().
      video.play().then(() => video.pause(), () => undefined);

      // Ease the playhead towards the scroll position and only seek when the last seek
      // has landed: short-GOP footage keeps each seek cheap.
      let current = 0;
      const tick = () => {
        if (video.readyState < 2) return;
        current += (target - current) * 0.2;
        if (!video.seeking && Math.abs(video.currentTime - current) > 1 / (FPS * 2)) {
          video.currentTime = current;
        }
      };
      gsap.ticker.add(tick);
      return () => gsap.ticker.remove(tick);
    },
    { scope: trackRef },
  );

  return (
    <section ref={trackRef} className={styles.heroTrack} aria-labelledby="prueba-hero-title">
      <div className={claro.heroSticky}>
        <div className={styles.stage}>
          <picture>
            <source media="(max-width: 767px)" srcSet={portrait.srcSet} />
            <source srcSet={desktop.srcSet} />
            <img
              {...desktop}
              alt="Cuatro corredores del club, con la camiseta naranja y blanca, suben por un sendero de caliza al atardecer con el mar al fondo."
              className={styles.media}
              fetchPriority="high"
            />
          </picture>
          <video
            ref={videoRef}
            className={`${styles.media} ${styles.video}`}
            muted
            playsInline
            preload="auto"
            aria-hidden
            tabIndex={-1}
          >
            <source src={`${DIR}/runners-portrait.mp4`} type="video/mp4" media="(max-width: 767px)" />
            <source src={`${DIR}/runners.mp4`} type="video/mp4" />
          </video>
        </div>

        <div ref={scrimRef} className={claro.heroScrim} aria-hidden />

        <div className={claro.heroCopy}>
          <div ref={copyRef}>
            <HeroCopy titleId="prueba-hero-title" />
          </div>
        </div>

        <div ref={hintRef} className={claro.scrollHint} aria-hidden>
          <span className={claro.scrollHintBar} />
          <span className={claro.hintLabel}>Baja y corre con nosotros</span>
        </div>
      </div>
    </section>
  );
}
