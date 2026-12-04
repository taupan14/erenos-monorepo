import type { Locale } from "./i18n";
import { altText, loc } from "./localize";
import { mediaUrl, type MediaRef } from "./media";
import type { Messages } from "./messages";

/** Maksimal item di header termasuk Beranda. Batas yang sama dijaga CMS dan fungsi SQL save_nav_menu. */
export const NAV_MAX_ITEMS = 7;

/** Menu tetap: nama diambil dari kamus (`nav.<key>`); CMS hanya mengatur urutan dan tampil/sembunyi. */
export const FIXED_NAV = {
  about: { path: "/tentang" },
  academics: { path: "/akademik" },
  facilities: { path: "/fasilitas" },
  news: { path: "/berita" },
  admission: { path: "/admisi" },
  contact: { path: "/kontak" },
  careers: { path: "/karir" },
} as const;
export type FixedKey = keyof typeof FIXED_NAV;

/** Menu tetap yang memakai mega menu (isinya otomatis dari data jenjang). */
const MEGA_KEY: FixedKey = "academics";

/** Susunan cadangan bila tabel nav_items kosong/gagal dibaca: sama dengan header sebelum menu dinamis. */
const DEFAULT_ORDER: FixedKey[] = [
  "about",
  "academics",
  "facilities",
  "news",
  "admission",
  "contact",
];

/** Baris nav_items yang terbit (hasil query getNavRows). */
export type NavRow = {
  id: string;
  parent_id: string | null;
  kind: "fixed" | "custom";
  fixed_key: string | null;
  label: string | null;
  label_en: string | null;
  href: string | null;
  open_new_tab: boolean;
  sort_order: number;
  /** Halaman Khusus tujuan; null bila tidak dipilih, belum terbit, atau sudah dihapus. */
  page: { slug: string } | null;
};

export type NavChildView = {
  id: string;
  label: string;
  href: string;
  newTab: boolean;
};

/** Item header siap tampil (bahasa sudah dipilih). */
export type NavItemView = {
  id: string;
  label: string;
  /** Tujuan; null = hanya pembuka sub-menu. */
  href: string | null;
  newTab: boolean;
  /** Mega menu Akademik. */
  mega: boolean;
  children: NavChildView[];
};

const isFixedKey = (k: string | null): k is FixedKey =>
  k !== null && Object.prototype.hasOwnProperty.call(FIXED_NAV, k);

function destination(r: NavRow): string | null {
  if (r.page) return `/halaman/${r.page.slug}`;
  const h = r.href?.trim();
  return h ? h : null;
}

/**
 * Menyusun menu header: Beranda selalu pertama, lalu menu tetap/custom yang terbit sesuai urutan.
 * Menu custom tanpa tujuan dan tanpa sub-menu (mis. halaman tujuan masih draf atau sudah dihapus)
 * tidak ditampilkan. Dipotong sampai NAV_MAX_ITEMS sebagai pengaman.
 */
export function resolveNav(
  rows: NavRow[],
  locale: Locale,
  m: Messages,
): NavItemView[] {
  const home: NavItemView = {
    id: "home",
    label: m.nav.home,
    href: "/",
    newTab: false,
    mega: false,
    children: [],
  };
  const fixedView = (key: FixedKey, id: string): NavItemView => ({
    id,
    label: m.nav[key],
    href: FIXED_NAV[key].path,
    newTab: false,
    mega: key === MEGA_KEY,
    children: [],
  });

  if (!rows.some((r) => r.kind === "fixed")) {
    return [home, ...DEFAULT_ORDER.map((k) => fixedView(k, k))];
  }

  const byOrder = [...rows].sort((a, b) => a.sort_order - b.sort_order);
  const kids = new Map<string, NavRow[]>();
  for (const r of byOrder) {
    if (!r.parent_id) continue;
    kids.set(r.parent_id, [...(kids.get(r.parent_id) ?? []), r]);
  }

  const items: NavItemView[] = [];
  for (const r of byOrder) {
    if (r.parent_id) continue;
    if (r.kind === "fixed") {
      if (isFixedKey(r.fixed_key)) items.push(fixedView(r.fixed_key, r.id));
      continue;
    }
    const label = loc(r, "label", locale);
    if (!label) continue;
    const children: NavChildView[] = [];
    for (const c of kids.get(r.id) ?? []) {
      const cl = loc(c, "label", locale);
      const ch = destination(c);
      if (cl && ch)
        children.push({
          id: c.id,
          label: cl,
          href: ch,
          newTab: c.open_new_tab,
        });
    }
    const href = destination(r);
    if (!href && children.length === 0) continue;
    items.push({
      id: r.id,
      label,
      href,
      newTab: r.open_new_tab,
      mega: false,
      children,
    });
  }

  return [home, ...items.slice(0, NAV_MAX_ITEMS - 1)];
}

/** Baris academic_menu_card yang terbit. */
export type MenuCardRow = {
  title: string | null;
  title_en: string | null;
  description: string | null;
  description_en: string | null;
  photo: MediaRef;
};

/** Kartu besar di mega menu Akademik, siap tampil. */
export type MegaCardView = {
  title: string;
  text: string;
  photoUrl: string | null;
  photoAlt: string;
};

/** Isi dari CMS bila ada; bagian yang kosong memakai teks bawaan kamus. */
export function resolveMegaCard(
  row: MenuCardRow | null,
  locale: Locale,
  m: Messages,
): MegaCardView {
  return {
    title: loc(row, "title", locale) ?? m.mega.title,
    text: loc(row, "description", locale) ?? m.mega.text,
    photoUrl: mediaUrl(row?.photo),
    photoAlt: altText(row?.photo, locale, m.mega.photo),
  };
}
