// Menu header website (Pengaturan → Menu header). Dipakai editor (klien), Server Action, dan panel (server).
// Menu tetap + batas jumlah harus sama dengan apps/web/lib/nav.ts dan fungsi SQL save_nav_menu.

/** Maksimal item di header termasuk Beranda. Beranda tidak diatur di CMS, jadi yang diatur maksimal 6. */
export const NAV_MAX_ITEMS = 7;
export const NAV_MAX_SHOWN = NAV_MAX_ITEMS - 1;
export const NAV_MAX_CHILDREN = 8;
/** Pengaman jumlah menu custom tingkat atas (termasuk yang disembunyikan). */
export const NAV_MAX_CUSTOM = 12;
export const LABEL_MAX = 40;

export const FIXED_MENU = [
  { key: "about", label: "Tentang", note: "" },
  {
    key: "academics",
    label: "Akademik",
    note: "Mega menu jenjang tampil otomatis",
  },
  { key: "facilities", label: "Fasilitas", note: "" },
  { key: "news", label: "Berita", note: "" },
  { key: "admission", label: "Admisi", note: "" },
  { key: "contact", label: "Kontak", note: "" },
  { key: "careers", label: "Karir", note: "" },
] as const;
export type FixedKey = (typeof FIXED_MENU)[number]["key"];

/** Pilihan tujuan "Halaman situs" (halaman bawaan website). */
export const SITE_PATHS = [
  { path: "/", label: "Beranda" },
  { path: "/tentang", label: "Tentang" },
  { path: "/akademik", label: "Akademik" },
  { path: "/fasilitas", label: "Fasilitas" },
  { path: "/berita", label: "Berita" },
  { path: "/galeri", label: "Galeri" },
  { path: "/admisi", label: "Admisi" },
  { path: "/faq", label: "FAQ" },
  { path: "/kontak", label: "Kontak" },
  { path: "/karir", label: "Karir" },
] as const;

export type DestKind = "none" | "page" | "site" | "url";

/** Satu menu (tingkat atas atau sub-menu) di editor. */
export type NavDraft = {
  id: string;
  parentId: string | null;
  kind: "fixed" | "custom";
  fixedKey: FixedKey | null;
  label: string;
  labelEn: string;
  dest: DestKind;
  pageId: string;
  /** Path (dest "site") atau URL (dest "url"). */
  path: string;
  newTab: boolean;
  /** Tampil di header. Sub-menu selalu true; ikut sembunyi bila induknya disembunyikan. */
  visible: boolean;
};
export type NavTop = NavDraft & { children: NavDraft[] };

export type NavPage = {
  id: string;
  title: string;
  slug: string;
  published: boolean;
};

/** Baris tabel nav_items seperti dibaca CMS. */
export type NavDbRow = {
  id: string;
  parent_id: string | null;
  kind: string;
  fixed_key: string | null;
  label: string | null;
  label_en: string | null;
  href: string | null;
  custom_page_id: string | null;
  open_new_tab: boolean;
  sort_order: number;
  status: string;
};

const isFixedKey = (k: string | null): k is FixedKey =>
  FIXED_MENU.some((f) => f.key === k);

function toDraft(r: NavDbRow): NavDraft {
  const fixed = r.kind === "fixed";
  const dest: DestKind = r.custom_page_id
    ? "page"
    : r.href
      ? SITE_PATHS.some((p) => p.path === r.href)
        ? "site"
        : "url"
      : "none";
  return {
    id: r.id,
    parentId: r.parent_id,
    kind: fixed ? "fixed" : "custom",
    fixedKey: fixed && isFixedKey(r.fixed_key) ? r.fixed_key : null,
    label: r.label ?? "",
    labelEn: r.label_en ?? "",
    dest,
    pageId: r.custom_page_id ?? "",
    path: r.href ?? "",
    newTab: r.open_new_tab,
    visible: r.status === "published",
  };
}

/** Menyusun baris database menjadi pohon: menu tingkat atas berurutan, masing-masing dengan sub-menunya. */
export function buildNavTree(rows: NavDbRow[]): NavTop[] {
  const sorted = [...rows].sort((a, b) => a.sort_order - b.sort_order);
  const kids = new Map<string, NavDraft[]>();
  for (const r of sorted) {
    if (!r.parent_id) continue;
    kids.set(r.parent_id, [
      ...(kids.get(r.parent_id) ?? []),
      { ...toDraft(r), visible: true },
    ]);
  }
  return sorted
    .filter((r) => !r.parent_id)
    .map((r) => ({ ...toDraft(r), children: kids.get(r.id) ?? [] }));
}

/** Pohon → daftar datar (urutan array = urutan tampil di tiap induk). */
export function flattenNav(top: NavTop[]): NavDraft[] {
  return top.flatMap(({ children, ...t }) => [
    t,
    ...children.map((c) => ({ ...c, parentId: t.id })),
  ]);
}
