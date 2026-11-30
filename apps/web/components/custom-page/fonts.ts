import {
  Lato,
  Merriweather,
  Poppins,
  Source_Sans_3,
  Source_Serif_4,
} from "next/font/google";
import type { FontKey } from "@erenos/shared";

// Font tambahan khusus Halaman Khusus. preload:false → berkas font hanya diunduh bila benar-benar dipakai.
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-cp-source-serif",
  display: "swap",
  preload: false,
});
const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-cp-source-sans",
  display: "swap",
  preload: false,
});
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-cp-poppins",
  display: "swap",
  preload: false,
});
const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-cp-merriweather",
  display: "swap",
  preload: false,
});
const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-cp-lato",
  display: "swap",
  preload: false,
});

export const FONT_CLASS = [sourceSerif, sourceSans, poppins, merriweather, lato]
  .map((f) => f.variable)
  .join(" ");

/** Pasangan font judul/isi. Playfair + Inter sudah dimuat oleh layout situs. */
export const FONT_VARS: Record<FontKey, { head: string; body: string }> = {
  playfair: {
    head: "var(--font-playfair), Georgia, serif",
    body: "var(--font-inter), system-ui, sans-serif",
  },
  source: {
    head: "var(--font-cp-source-serif), Georgia, serif",
    body: "var(--font-cp-source-sans), system-ui, sans-serif",
  },
  poppins: {
    head: "var(--font-cp-poppins), system-ui, sans-serif",
    body: "var(--font-cp-poppins), system-ui, sans-serif",
  },
  merriweather: {
    head: "var(--font-cp-merriweather), Georgia, serif",
    body: "var(--font-cp-lato), system-ui, sans-serif",
  },
};
