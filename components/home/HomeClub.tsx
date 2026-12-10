"use client";

import { useEffect, useRef, useState } from "react";
import { FogLayer, type FogSheet } from "@/components/claro/CloudScene";
import claro from "@/components/claro/claro.module.css";
import { gsap, useGSAP } from "@/lib/gsap";
import styles from "./home.module.css";

/**
 * Fog sheets over a pale sky: one behind the manifesto, two in front of it. `speed` is
 * tiles per second of idle drift, `scroll` tiles travelled over the whole section,
 * `dir` the drift direction (opposite sheets read as depth).
 */
const SHEETS: (FogSheet & { speed: number; scroll: number; dir: 1 | -1; front: boolean })[] = [
  { src: "/heroes/claro/fog-far.webp", aspect: 2400 / 560, top: 6, height: 62, opacity: 0.9, speed: 0.006, scroll: 0.25, dir: 1, front: false },
  { src: "/heroes/claro/fog-mid.webp", aspect: 2400 / 640, top: 22, height: 70, opacity: 1, speed: 0.011, scroll: 0.5, dir: -1, front: true },
  { src: "/heroes/claro/fog-near.webp", aspect: 2400 / 720, top: 34, height: 80, opacity: 1, speed: 0.018, scroll: 0.9, dir: 1, front: true },
];

/** The club opens on drifting clouds that part to reveal the manifesto and close again. */
export function HomeClub() {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const whiteRef = useRef<HTMLDivElement>(null);
  const strips = useRef<(HTMLDivElement | null)[]>([]);
  // Fetch the fog sheets after the first render settles: once the page has loaded and
  // the browser is idle, or earlier if the visitor is already scrolling towards them.
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const show = () => setNear(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && show(), { rootMargin: "100% 0px" });
    io.observe(el);
    let idle = 0;
    const whenIdle = () => {
      idle = window.requestIdleCallback ? window.requestIdleCallback(show, { timeout: 2500 }) : window.setTimeout(show, 1000);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
    return () => {
      io.disconnect();
      window.removeEventListener("load", whenIdle);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
    };
  }, []);

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const sticky = stickyRef.current;
      if (reduced || !sticky) return;

      // Clouds thick → part to reveal the manifesto → gather again and fade to white.
      let progress = 0;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: trackRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
          onUpdate: (self) => {
            progress = self.progress;
          },
        },
      });
      tl.fromTo(frontRef.current, { opacity: 1 }, { opacity: 0.32, ease: "power1.out", duration: 0.34 }, 0)
        .fromTo(copyRef.current, { autoAlpha: 0, y: 40, filter: "blur(10px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.3 }, 0.06)
        .to(frontRef.current, { opacity: 1, ease: "power1.in", duration: 0.28 }, 0.6)
        .to(copyRef.current, { autoAlpha: 0, y: -40, filter: "blur(10px)", duration: 0.24 }, 0.66)
        .fromTo(whiteRef.current, { opacity: 0 }, { opacity: 1, ease: "power2.in", duration: 0.18 }, 0.82);

      let tiles: number[] = [];
      const measure = () => {
        tiles = SHEETS.map((f) => (sticky.offsetHeight * f.height * f.aspect) / 100);
      };
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(sticky);

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 });
      io.observe(sticky);

      let t = 0;
      const tick = (_time: number, deltaMs: number) => {
        if (!visible || document.hidden) return;
        t += Math.min(deltaMs, 64) / 1000;
        SHEETS.forEach((f, i) => {
          const el = strips.current[i];
          const tile = tiles[i];
          if (!el || !tile) return;
          // keep the offset in (-1, 0] tiles whichever way the sheet drifts
          const travelled = (((t * f.speed + progress * f.scroll) * f.dir) % 1 + 1) % 1;
          el.style.transform = `translate3d(${(-travelled * tile).toFixed(1)}px, ${(-progress * 14).toFixed(2)}%, 0)`;
        });
      };
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        ro.disconnect();
        io.disconnect();
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    },
    { scope: trackRef },
  );

  const layer = (i: number) => (
    <FogLayer key={i} f={SHEETS[i]} load={near} stripRef={(el) => void (strips.current[i] = el)} />
  );

  return (
    <section ref={trackRef} id="club" className={styles.clubTrack} aria-labelledby="home-club-title">
      <div ref={stickyRef} className={`${claro.heroSticky} ${styles.clubSky}`}>
        {SHEETS.map((s, i) => !s.front && layer(i))}

        <div className={styles.clubCopy}>
          <div ref={copyRef}>
            <p className={`${claro.eyebrow} text-[var(--c-orange-deep)]`}>El club</p>
            <h2 id="home-club-title" className={`${claro.display} ${styles.clubTitle}`}>
              La otra vertiente
              <br />
              <span className="text-[var(--c-stone)]">empieza donde acaba</span>
              <br />
              el asfalto.
            </h2>
          </div>
        </div>

        <div ref={frontRef} className={styles.clubFront} aria-hidden>
          {SHEETS.map((s, i) => s.front && layer(i))}
        </div>
        <div ref={whiteRef} className={`${claro.whiteout} ${styles.clubWhite}`} aria-hidden />
      </div>
    </section>
  );
}
