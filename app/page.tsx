import { Barlow, Barlow_Condensed } from "next/font/google";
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
import { HomeClub } from "@/components/home/HomeClub";
import { HomeHero } from "@/components/home/HomeHero";
import { photos, type ClubPhoto } from "@/content";
import { getInstagramPosts } from "@/lib/instagram";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Claro's type system: a heavy condensed grotesque for headlines and Barlow for text.
// Only the weights the stylesheet uses (700 buttons/names, 800 headlines).
const display = Barlow_Condensed({
  variable: "--font-claro-display",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

const sans = Barlow({
  variable: "--font-claro-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const GALLERY_SIZE = 12;

// Group photo (3:4): a square frame anchored at the bottom keeps everyone in and trims sky.
const JOIN_PHOTO = {
  src: "/heroes/home/jabega.jpg",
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

export default async function HomePage() {
  // Render per request so every visit gets its own gallery.
  await connection();
  const shots = pickRandom(photos, GALLERY_SIZE);
  const instagramPosts = await getInstagramPosts();

  return (
    <SmoothScroll>
      <div id="top" className={`${display.variable} ${sans.variable} ${styles.root}`}>
        <ClaroNav />
        <main>
          <HomeHero />
          <HomeClub />
          <ClaroIntro headless />
          <ClaroSeason />
          <ClaroPeaks />
          <ClaroGallery shots={shots} instagramPosts={instagramPosts} />
          <ClaroJoin photo={JOIN_PHOTO} />
          <ClaroSponsors />
        </main>
        <ClaroFooter />
      </div>
    </SmoothScroll>
  );
}
