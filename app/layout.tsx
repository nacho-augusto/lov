import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { club } from "@/content/club";
import { siteUrl } from "@/lib/site";
import "./globals.css";

// Body fallback only: the site, panel and portal set their own type, so it is never
// preloaded (the browser fetches it only if some text actually uses it).
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${club.name} · Club de trail running en Málaga`,
    template: `%s · ${club.name}`,
  },
  description:
    "Club deportivo de montaña y trail running de Rincón de la Victoria (Axarquía, Málaga). Corremos por la otra vertiente: del mar a los 2.000 metros.",
  keywords: [
    "trail running Málaga",
    "club de montaña Axarquía",
    "Rincón de la Victoria",
    "La Maroma",
    "carreras por montaña",
    "La Otra Vertiente",
  ],
  openGraph: {
    title: `${club.name} · Trail running en Málaga`,
    description:
      "Corremos por la otra vertiente. Club de montaña y trail running en la Axarquía malagueña.",
    locale: "es_ES",
    siteName: club.name,
    url: "/",
    type: "website",
  },
  twitter: { card: "summary" },
};

export const viewport: Viewport = {
  themeColor: "#07090c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${archivo.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
