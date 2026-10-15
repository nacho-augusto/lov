import type { Metadata } from "next";
import { connection } from "next/server";
import SmoothScroll from "@/components/shared/SmoothScroll";
import { ClaroFooter } from "@/components/claro/ClaroFooter";
import { ClaroGallery } from "@/components/claro/ClaroGallery";
import { ClaroIntro } from "@/components/claro/ClaroIntro";
import { ClaroJoin } from "@/components/claro/ClaroJoin";
import { ClaroNav } from "@/components/claro/ClaroNav";
import { ClaroPeaks } from "@/components/claro/ClaroPeaks";
import { ClaroSeason } from "@/components/claro/ClaroSeason";
import { ClaroSponsors } from "@/components/claro/ClaroSponsors";
import styles from "@/components/claro/claro.module.css";
import { PruebaClub } from "@/components/prueba/PruebaClub";
import { PruebaHero } from "@/components/prueba/PruebaHero";
import { photos, type ClubPhoto } from "@/content";

export const metadata: Metadata = {
  title: "Prueba",
  description:
    "Claro con los corredores de Hora dorada en portada, el mar de nubes abriendo el club y una galería distinta en cada visita.",
};

const GALLERY_SIZE = 12;

// Group photo (3:4): a square frame anchored at the bottom keeps everyone in and trims sky.
const JOIN_PHOTO = {
  src: "/heroes/prueba/jabega.jpg",
  alt: "Grupo de corredores del club con la equipación naranja y blanca, posando juntos tras una carrera.",
  width: 1200,
  height: 1600,
  figureClassName: "aspect-square!",
  imageClassName: "object-bottom",
};

// Fisher–Yates on a copy: a fresh, unbiased pick of the photo library.
function pickRandom(list: ClubPhoto[], n: number) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

export default async function PruebaPage() {
  // Render per request so every visit gets its own gallery.
  await connection();
  const shots = pickRandom(photos, GALLERY_SIZE);

  return (
    <SmoothScroll>
      <div id="top" className={styles.root}>
        <ClaroNav />
        <main>
          <PruebaHero />
          <PruebaClub />
          <ClaroIntro headless />
          <ClaroSeason />
          <ClaroPeaks />
          <ClaroGallery shots={shots} />
          <ClaroJoin photo={JOIN_PHOTO} />
          <ClaroSponsors />
        </main>
        <ClaroFooter />
      </div>
    </SmoothScroll>
  );
}
