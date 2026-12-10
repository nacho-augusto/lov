// "Gracias a quienes lo hacen posible": the supporters the club thanks in its 2026 posts.
// `current: true` = listed in the club's most recent posts (summer 2026).

export interface Sponsor {
  name: string;
  /** Instagram handle without @, when the club tagged one. */
  instagram?: string;
  /** Official website, when the business has one. */
  website?: string;
  /** Logo taken from the business's own website; paths relative to /public. */
  logo?: {
    src: string;
    width: number;
    height: number;
    /** light artwork on its own dark tile */
    dark?: boolean;
    /** artwork with its own background: shown as a rounded tile */
    tile?: boolean;
  };
  current: boolean;
}

export const sponsorsIntro = "Gracias a quienes lo hacen posible";

/** The club's technology partner: builds and runs this website. Featured above the sponsors. */
export const techPartner = {
  name: "BluchIA",
  role: "Socio tecnológico",
  blurb: "La web del club está diseñada, desarrollada y mantenida por BluchIA.",
  url: "https://bluchia.com",
  /** Lockup (cat + wordmark) and mark (cat only), teal and white; paths relative to /public. */
  logo: {
    lockupTeal: "/brand/bluchia/logo-lockup-teal.png",
    lockupWhite: "/brand/bluchia/logo-lockup-white.png",
    markTeal: "/brand/bluchia/logo-mark-teal.png",
    markWhite: "/brand/bluchia/logo-mark-white.png",
  },
};

// Websites, handles and logos checked on 2026-10-15 against each business's own site.
// Elazar, Alimentación Nando and SD Abogados have no web presence we could confirm.
// Revestimientos Pérez's logo was supplied by the club (no website or Instagram).
export const sponsors: Sponsor[] = [
  {
    name: "Turismo Rincón de la Victoria",
    instagram: "turismoenrincon",
    website: "https://www.turismoenrincon.es",
    logo: { src: "/sponsors/turismo-rincon-de-la-victoria.png", width: 450, height: 217 },
    current: true,
  },
  {
    name: "Villa Antiopa",
    website: "https://www.turismoenrincon.es/villa-antiopa",
    logo: { src: "/sponsors/villa-antiopa.jpg", width: 503, height: 189 },
    current: true,
  },
  {
    name: "Morente Studio Cocinas",
    instagram: "morentestudiococinas",
    website: "https://morentestudiococinas.com",
    logo: { src: "/sponsors/morente-estudio-cocinas.jpg", width: 800, height: 590, dark: true },
    current: true,
  },
  {
    name: "Gameplay Stores",
    instagram: "gameplaystores",
    website: "https://www.gameplaystores.es",
    logo: { src: "/sponsors/gameplay-explosive.svg", width: 2027, height: 543 },
    current: true,
  },
  { name: "Elazar Salón de Juego", current: true },
  {
    name: "Obras y Reformas Revestimientos Pérez",
    logo: { src: "/sponsors/revestimientos-perez-nuevo.jpg", width: 2048, height: 1152, tile: true },
    current: true,
  },
  {
    name: "AOVE Málaga",
    instagram: "aovemalaga",
    website: "https://www.aovemalaga.com",
    logo: { src: "/sponsors/aove-malaga.png", width: 196, height: 64 },
    current: false,
  },
  {
    name: "Interni Esterni Interiorismo",
    instagram: "interniesterni_interiorismo",
    website: "https://www.ie2.es",
    logo: { src: "/sponsors/interni-esterni.png", width: 235, height: 38 },
    current: false,
  },
  {
    name: "Multiservicios Toro",
    instagram: "multiserviciostoro",
    website: "https://www.multiserviciostoro.com",
    logo: { src: "/sponsors/multiservicios-toro.png", width: 379, height: 313 },
    current: false,
  },
  {
    name: "Fisioterapia y Pilates Vitae",
    instagram: "fisioterapiaypilatesvitae",
    website: "https://fisioterapiavitae.com",
    logo: { src: "/sponsors/fisioterapia-pilates-vitae.png", width: 196, height: 92 },
    current: false,
  },
  {
    name: "HCC Hotel",
    instagram: "hcc.hotel",
    website: "http://www.hotelcasaconsistorial.com",
    logo: { src: "/sponsors/hcc-hotel.jpg", width: 340, height: 140 },
    current: false,
  },
  { name: "Alimentación Nando", current: false },
  {
    name: "Fodinsa Instalaciones",
    website: "https://www.fodinsa.com",
    logo: { src: "/sponsors/fodinsa-instalaciones.png", width: 900, height: 320 },
    current: false,
  },
  { name: "SD Abogados", current: false },
];
