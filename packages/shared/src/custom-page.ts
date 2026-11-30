// Skema Halaman Khusus (page builder). Dipakai CMS (editor + validasi) dan website (render).
// Murni TypeScript tanpa dependensi; semua masukan dari JSON dinormalkan oleh normalizePage().

export type Align = "left" | "center" | "right";
export type Tone = "plain" | "soft" | "base";
export type Space = "s" | "m" | "l";
export type ButtonStyle = "gold" | "base" | "outline";
export type FontKey = "playfair" | "source" | "poppins" | "merriweather";
export type FloatPosition = "bottom-left" | "bottom-center" | "bottom-right";

export const ALIGNS: Align[] = ["left", "center", "right"];
export const TONES: Tone[] = ["plain", "soft", "base"];
export const SPACES: Space[] = ["s", "m", "l"];
export const BUTTON_STYLES: ButtonStyle[] = ["gold", "base", "outline"];
export const FLOAT_POSITIONS: FloatPosition[] = [
  "bottom-left",
  "bottom-center",
  "bottom-right",
];
export const ICON_NAMES = [
  "book",
  "users",
  "cross",
  "heart",
  "flask",
  "screen",
  "ball",
  "cap",
] as const;

export const FONTS: { key: FontKey; label: string }[] = [
  { key: "playfair", label: "Playfair + Inter" },
  { key: "source", label: "Source Serif + Sans" },
  { key: "poppins", label: "Poppins" },
  { key: "merriweather", label: "Merriweather + Lato" },
];

/** Warna dasar (19 pilihan). Warna gelap, tint, dan warna teks di atasnya dihitung otomatis. */
export const COLORS: { key: string; label: string; hex: string }[] = [
  { key: "erenos", label: "Biru Erenos", hex: "#2F55A4" },
  { key: "navy", label: "Navy", hex: "#14295A" },
  { key: "ocean", label: "Biru Laut", hex: "#0B6E99" },
  { key: "sky", label: "Biru Langit", hex: "#3B82C4" },
  { key: "teal", label: "Teal", hex: "#0F766E" },
  { key: "emerald", label: "Hijau Zamrud", hex: "#1E8E5A" },
  { key: "forest", label: "Hijau Hutan", hex: "#2F6B3A" },
  { key: "olive", label: "Hijau Zaitun", hex: "#6B7F23" },
  { key: "gold", label: "Emas Tua", hex: "#B8860B" },
  { key: "amber", label: "Kuning", hex: "#E0AE2E" },
  { key: "orange", label: "Oranye", hex: "#D9731A" },
  { key: "brick", label: "Merah Bata", hex: "#B23A2B" },
  { key: "wine", label: "Merah Anggur", hex: "#8A1F3D" },
  { key: "rose", label: "Merah Muda", hex: "#C2416C" },
  { key: "purple", label: "Ungu", hex: "#6D3FA0" },
  { key: "indigo", label: "Indigo", hex: "#4338CA" },
  { key: "brown", label: "Cokelat", hex: "#7A4B2A" },
  { key: "slate", label: "Abu Batu", hex: "#475569" },
  { key: "charcoal", label: "Hitam Arang", hex: "#1F2937" },
];

export type PageTheme = {
  font: FontKey;
  color: string;
  pageBg: "white" | "tint";
  footer: boolean;
};

export type Img = { src: string; alt: string };
export type CardItem = {
  icon: string;
  title: string;
  text: string;
  url: string;
};

type Base = { id: string };
export type BannerBlock = Base & {
  type: "banner";
  title: string;
  text: string;
  image: string;
  imageAlt: string;
  overlay: boolean;
  height: Space;
  buttonLabel: string;
  buttonUrl: string;
  buttonStyle: ButtonStyle;
  align: Align;
};
export type HeadingBlock = Base & {
  type: "heading";
  text: string;
  level: 2 | 3;
  align: Align;
  tone: Tone;
  space: Space;
};
export type TextBlock = Base & {
  type: "text";
  html: string;
  align: Align;
  tone: Tone;
  width: "narrow" | "wide";
  space: Space;
};
export type ImagesBlock = Base & {
  type: "images";
  items: Img[];
  layout: "grid" | "scroll";
  columns: 2 | 3 | 4;
  align: Align;
  space: Space;
};
export type ButtonBlock = Base & {
  type: "button";
  label: string;
  url: string;
  style: ButtonStyle;
  align: Align;
  newTab: boolean;
  space: Space;
};
export type CardsBlock = Base & {
  type: "cards";
  columns: 2 | 3 | 4;
  items: CardItem[];
  align: Align;
  tone: Tone;
  space: Space;
};
export type DividerBlock = Base & {
  type: "divider";
  style: "line" | "space";
  space: Space;
};
export type YoutubeBlock = Base & {
  type: "youtube";
  url: string;
  title: string;
  width: "narrow" | "wide";
  align: Align;
  space: Space;
};
export type FloatingBlock = Base & {
  type: "floating";
  label: string;
  url: string;
  position: FloatPosition;
  style: ButtonStyle;
  newTab: boolean;
};
export type Block =
  | BannerBlock
  | HeadingBlock
  | TextBlock
  | ImagesBlock
  | ButtonBlock
  | CardsBlock
  | DividerBlock
  | YoutubeBlock
  | FloatingBlock;
export type BlockType = Block["type"];
export type PageData = { title: string; theme: PageTheme; blocks: Block[] };

export const BLOCK_LABEL: Record<BlockType, string> = {
  banner: "Banner",
  heading: "Judul",
  text: "Teks",
  images: "Gambar",
  button: "Tombol",
  cards: "Kolom kartu",
  divider: "Pemisah",
  youtube: "Video YouTube",
  floating: "Floating Button",
};
export const BLOCK_TYPES = Object.keys(BLOCK_LABEL) as BlockType[];

export const MAX_BLOCKS = 60;
export const RESERVED_SLUGS = ["preview"];
export const MEDIA_PATH_RE =
  /^\d{4}\/\d{2}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-[a-z0-9-]+\.(jpg|png|webp|avif|gif)$/;

// ------------------------------------------------------------------ util

const uid = () => {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  return (
    c?.randomUUID?.() ??
    `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
  ).slice(0, 36);
};

const str = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";
const pick = <T extends string | number>(
  v: unknown,
  list: readonly T[],
  fb: T,
): T => (list.includes(v as T) ? (v as T) : fb);
const bool = (v: unknown, fb: boolean) => (typeof v === "boolean" ? v : fb);

/** Tautan yang aman: path internal, #anchor, http(s), mailto, tel. Selain itu dikosongkan. */
export function safeUrl(u: unknown): string {
  const s = str(u, 500);
  return /^(\/(?!\/)|#|https?:\/\/\S|mailto:\S|tel:\S)/i.test(s) ? s : "";
}

/** ID video YouTube dari URL (watch, youtu.be, embed, shorts, live) atau ID polos; null bila tidak valid. */
export function youtubeId(input: string): string | null {
  const s = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const m =
    /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com|youtube-nocookie\.com)\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})(?:[?&#/]|$)/i.exec(
      s,
    ) ?? /^https?:\/\/youtu\.be\/([A-Za-z0-9_-]{11})(?:[?&#/]|$)/i.exec(s);
  return m?.[1] ?? null;
}

// ------------------------------------------------------------------ warna

const toRgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];
const toHex = (c: number[]) =>
  `#${c
    .map((x) =>
      Math.round(Math.max(0, Math.min(255, x)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
const mix = (a: string, b: string, t: number) => {
  const x = toRgb(a),
    y = toRgb(b);
  return toHex(
    [0, 1, 2].map((i) => (x[i] as number) * (1 - t) + (y[i] as number) * t),
  );
};
const luminance = (hex: string) => {
  const [r, g, b] = toRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
};

/** Variabel warna tema: base, dark (judul), tint (latar lembut), on (teks di atas base, kontras ≥ 4,5). */
export function themeVars(colorKey: string) {
  const base = (COLORS.find((c) => c.key === colorKey) ?? COLORS[0]!).hex;
  return {
    base,
    dark: mix(base, "#0B1220", 0.45),
    tint: mix(base, "#FFFFFF", 0.92),
    on: contrast("#FFFFFF", base) >= 4.5 ? "#FFFFFF" : "#14295A",
  };
}

// ------------------------------------------------------------------ blok baru

export function newBlock(type: BlockType): Block {
  const id = uid();
  switch (type) {
    case "banner":
      return {
        id,
        type,
        title: "Judul banner",
        text: "Teks pengantar singkat.",
        image: "",
        imageAlt: "",
        overlay: true,
        height: "m",
        buttonLabel: "Selengkapnya",
        buttonUrl: "",
        buttonStyle: "gold",
        align: "left",
      };
    case "heading":
      return {
        id,
        type,
        text: "Judul bagian",
        level: 2,
        align: "left",
        tone: "plain",
        space: "m",
      };
    case "text":
      return {
        id,
        type,
        html: "<p>Tulis isi halaman di sini.</p>",
        align: "left",
        tone: "plain",
        width: "narrow",
        space: "m",
      };
    case "images":
      return {
        id,
        type,
        items: [{ src: "", alt: "" }],
        layout: "grid",
        columns: 3,
        align: "center",
        space: "m",
      };
    case "button":
      return {
        id,
        type,
        label: "Klik di sini",
        url: "",
        style: "gold",
        align: "center",
        newTab: false,
        space: "m",
      };
    case "cards":
      return {
        id,
        type,
        columns: 3,
        items: [1, 2, 3].map((n) => ({
          icon: "book",
          title: `Judul ${n}`,
          text: "Keterangan singkat.",
          url: "",
        })),
        align: "left",
        tone: "plain",
        space: "m",
      };
    case "divider":
      return { id, type, style: "line", space: "m" };
    case "youtube":
      return {
        id,
        type,
        url: "",
        title: "Video",
        width: "wide",
        align: "center",
        space: "m",
      };
    case "floating":
      return {
        id,
        type,
        label: "Daftar Sekarang",
        url: "",
        position: "bottom-right",
        style: "gold",
        newTab: false,
      };
  }
}

// ------------------------------------------------------------------ normalisasi

export function normalizeTheme(raw: unknown): PageTheme {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  return {
    font: pick(
      r.font,
      FONTS.map((f) => f.key),
      "playfair",
    ),
    color: pick(
      r.color,
      COLORS.map((c) => c.key),
      "navy",
    ),
    pageBg: pick(r.pageBg, ["white", "tint"] as const, "white"),
    footer: bool(r.footer, true),
  };
}

function normalizeBlock(raw: unknown): Block | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = str(r.id, 36) || uid();
  const align = pick(r.align, ALIGNS, "left");
  const tone = pick(r.tone, TONES, "plain");
  const space = pick(r.space, SPACES, "m");
  const btn = pick(r.style ?? r.buttonStyle, BUTTON_STYLES, "gold");
  switch (r.type) {
    case "banner": {
      const img = str(r.image, 200);
      return {
        id,
        type: "banner",
        title: str(r.title, 200),
        text: str(r.text, 600),
        image: MEDIA_PATH_RE.test(img) ? img : "",
        imageAlt: str(r.imageAlt, 200),
        overlay: bool(r.overlay, true),
        height: pick(r.height, SPACES, "m"),
        buttonLabel: str(r.buttonLabel, 60),
        buttonUrl: safeUrl(r.buttonUrl),
        buttonStyle: pick(r.buttonStyle, BUTTON_STYLES, "gold"),
        align,
      };
    }
    case "heading":
      return {
        id,
        type: "heading",
        text: str(r.text, 200),
        level: r.level === 3 ? 3 : 2,
        align,
        tone,
        space,
      };
    case "text":
      return {
        id,
        type: "text",
        html: typeof r.html === "string" ? r.html.slice(0, 50_000) : "",
        align,
        tone,
        width: pick(r.width, ["narrow", "wide"] as const, "narrow"),
        space,
      };
    case "images": {
      const items = (Array.isArray(r.items) ? r.items : [])
        .slice(0, 8)
        .map((i) => {
          const o = (i && typeof i === "object" ? i : {}) as Record<
            string,
            unknown
          >;
          const src = str(o.src, 200);
          return {
            src: MEDIA_PATH_RE.test(src) ? src : "",
            alt: str(o.alt, 200),
          };
        });
      return {
        id,
        type: "images",
        items: items.length ? items : [{ src: "", alt: "" }],
        layout: pick(r.layout, ["grid", "scroll"] as const, "grid"),
        columns: pick(Number(r.columns), [2, 3, 4] as const, 3),
        align,
        space,
      };
    }
    case "button":
      return {
        id,
        type: "button",
        label: str(r.label, 60),
        url: safeUrl(r.url),
        style: btn,
        align,
        newTab: bool(r.newTab, false),
        space,
      };
    case "cards": {
      const items = (Array.isArray(r.items) ? r.items : [])
        .slice(0, 8)
        .map((i) => {
          const o = (i && typeof i === "object" ? i : {}) as Record<
            string,
            unknown
          >;
          return {
            icon: (ICON_NAMES as readonly string[]).includes(String(o.icon))
              ? String(o.icon)
              : "",
            title: str(o.title, 100),
            text: str(o.text, 400),
            url: safeUrl(o.url),
          };
        });
      return {
        id,
        type: "cards",
        columns: pick(Number(r.columns), [2, 3, 4] as const, 3),
        items,
        align,
        tone,
        space,
      };
    }
    case "divider":
      return {
        id,
        type: "divider",
        style: pick(r.style, ["line", "space"] as const, "line"),
        space,
      };
    case "youtube":
      return {
        id,
        type: "youtube",
        url: str(r.url, 300),
        title: str(r.title, 150),
        width: pick(r.width, ["narrow", "wide"] as const, "wide"),
        align,
        space,
      };
    case "floating":
      return {
        id,
        type: "floating",
        label: str(r.label, 40),
        url: safeUrl(r.url),
        position: pick(r.position, FLOAT_POSITIONS, "bottom-right"),
        style: btn,
        newTab: bool(r.newTab, false),
      };
    default:
      return null;
  }
}

export function normalizeBlocks(raw: unknown): Block[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, MAX_BLOCKS)
    .map(normalizeBlock)
    .filter((b): b is Block => b !== null);
}

export function normalizePage(raw: unknown): PageData {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  return {
    title: str(r.title, 150),
    theme: normalizeTheme(r.theme),
    blocks: normalizeBlocks(r.blocks),
  };
}

// ------------------------------------------------------------------ template

export const TEMPLATES: {
  key: "a" | "b" | "c" | "blank";
  label: string;
  text: string;
  color: string;
  font: FontKey;
}[] = [
  {
    key: "a",
    label: "Template A — Pengumuman / Promosi",
    text: "Banner berwarna dengan ajakan, tiga kartu keunggulan, teks + foto, dan pita ajakan.",
    color: "navy",
    font: "playfair",
  },
  {
    key: "b",
    label: "Template B — Editorial / Cerita",
    text: "Judul besar di tengah, foto lebar, kolom teks sempit dengan kutipan, dan tombol garis.",
    color: "erenos",
    font: "source",
  },
  {
    key: "c",
    label: "Template C — Acara / Pendaftaran",
    text: "Banner acara, kartu info, langkah-langkah, strip foto, dan tombol daftar.",
    color: "teal",
    font: "poppins",
  },
  {
    key: "blank",
    label: "Kosong",
    text: "Mulai dari halaman kosong dan susun blok sendiri.",
    color: "navy",
    font: "playfair",
  },
];

export function templatePage(key: string): {
  theme: PageTheme;
  blocks: Block[];
} {
  const t = TEMPLATES.find((x) => x.key === key) ?? TEMPLATES[3]!;
  const theme: PageTheme = {
    font: t.font,
    color: t.color,
    pageBg: "white",
    footer: true,
  };
  const b = (type: BlockType, patch: Record<string, unknown> = {}) =>
    ({ ...newBlock(type), ...patch }) as Block;
  const cards = (
    items: Partial<CardItem>[],
    extra: Record<string, unknown> = {},
  ) =>
    b("cards", {
      items: items.map((i) => ({
        icon: "",
        title: "",
        text: "",
        url: "",
        ...i,
      })),
      ...extra,
    });
  const text = (html: string, extra: Record<string, unknown> = {}) =>
    b("text", { html, ...extra });

  if (key === "a") {
    return {
      theme,
      blocks: [
        b("banner", {
          title: "Judul halaman",
          text: "Teks pengantar singkat yang mengajak pengunjung.",
          buttonLabel: "Daftar sekarang",
          height: "l",
          overlay: false,
        }),
        cards([
          {
            icon: "book",
            title: "Keunggulan satu",
            text: "Keterangan singkat.",
          },
          {
            icon: "users",
            title: "Keunggulan dua",
            text: "Keterangan singkat.",
          },
          {
            icon: "heart",
            title: "Keunggulan tiga",
            text: "Keterangan singkat.",
          },
        ]),
        b("heading", { text: "Judul bagian" }),
        text(
          "<p>Paragraf isi halaman. Tambahkan lebih dari satu paragraf bila perlu.</p>",
          { width: "wide" },
        ),
        b("images", {
          items: [{ src: "", alt: "" }],
          layout: "grid",
          columns: 2,
        }),
        b("banner", {
          title: "Kalimat ajakan",
          text: "",
          buttonLabel: "Hubungi kami",
          height: "s",
          align: "center",
          overlay: false,
        }),
      ],
    };
  }
  if (key === "b") {
    return {
      theme,
      blocks: [
        b("heading", { text: "Judul halaman", align: "center", space: "l" }),
        text("<p>Kalimat pembuka yang menarik pembaca.</p>", {
          align: "center",
        }),
        b("images", {
          items: [{ src: "", alt: "" }],
          layout: "grid",
          columns: 2,
          space: "m",
        }),
        text(
          "<p>Paragraf pertama.</p><p>Paragraf kedua.</p><blockquote>Kutipan pilihan.</blockquote><p>Paragraf penutup.</p>",
        ),
        b("button", { label: "Pelajari lebih lanjut", style: "outline" }),
      ],
    };
  }
  if (key === "c") {
    return {
      theme,
      blocks: [
        b("banner", {
          title: "Judul acara",
          text: "Tanggal · Lokasi",
          buttonLabel: "Daftar",
          height: "l",
          overlay: false,
        }),
        cards(
          [
            { icon: "clock", title: "Tanggal", text: "[Isi tanggal]" },
            { icon: "pin", title: "Lokasi", text: "[Isi lokasi]" },
            { icon: "heart", title: "Biaya", text: "[Isi biaya]" },
          ].map((c) => ({ ...c, icon: "" })),
          { tone: "soft", align: "center" },
        ),
        b("heading", { text: "Alur kegiatan" }),
        cards([
          { icon: "", title: "01 Langkah pertama", text: "Keterangan." },
          { icon: "", title: "02 Langkah kedua", text: "Keterangan." },
          { icon: "", title: "03 Langkah ketiga", text: "Keterangan." },
        ]),
        b("images", {
          items: [1, 2, 3, 4].map(() => ({ src: "", alt: "" })),
          layout: "grid",
          columns: 4,
        }),
        b("button", { label: "Daftar sekarang" }),
      ],
    };
  }
  return { theme, blocks: [] };
}
