"use server";

import { revalidatePath } from "next/cache";
import { getCurrentStaff } from "@/lib/auth";
import { UUID_RE } from "@/lib/media";
import {
  FIXED_MENU,
  LABEL_MAX,
  NAV_MAX_CHILDREN,
  NAV_MAX_CUSTOM,
  NAV_MAX_SHOWN,
  SITE_PATHS,
  type NavDraft,
} from "@/lib/nav-menu";
import { revalidateWeb } from "@/lib/revalidate";
import { createClient } from "@/lib/supabase/server";

export type NavSaveResult =
  | { ok: true; web: boolean }
  | { ok: false; error: string };

const HREF_RE = /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i;
const fail = (error: string): NavSaveResult => ({ ok: false, error });

type Row = {
  id: string;
  parent_id: string | null;
  kind: "fixed" | "custom";
  fixed_key: string | null;
  label: string | null;
  label_en: string | null;
  href: string | null;
  custom_page_id: string | null;
  open_new_tab: boolean;
  sort_order: number;
  status: "published" | "draft";
};

/** Menyimpan seluruh susunan menu header (atomik lewat fungsi SQL save_nav_menu). Hanya Super Admin. */
export async function saveNavMenu(input: NavDraft[]): Promise<NavSaveResult> {
  const staff = await getCurrentStaff();
  if (!staff || staff.role !== "super_admin")
    return fail("Hanya Super Admin yang dapat mengubah menu header.");
  if (!Array.isArray(input) || input.length === 0 || input.length > 200)
    return fail("Data menu tidak valid. Muat ulang halaman.");

  const byId = new Map<string, NavDraft>();
  for (const d of input) {
    if (!d || typeof d.id !== "string" || !UUID_RE.test(d.id) || byId.has(d.id))
      return fail("Data menu tidak valid. Muat ulang halaman.");
    byId.set(d.id, d);
  }

  // Jumlah sub-menu per induk (dipakai aturan "tanpa tautan")
  const childCount = new Map<string, number>();
  for (const d of input) {
    if (d.parentId === null) continue;
    const parent = byId.get(d.parentId);
    if (
      !parent ||
      parent.kind !== "custom" ||
      parent.parentId !== null ||
      d.kind !== "custom"
    )
      return fail("Sub-menu hanya satu tingkat dan hanya untuk menu custom.");
    const n = (childCount.get(d.parentId) ?? 0) + 1;
    if (n > NAV_MAX_CHILDREN)
      return fail(`Maksimal ${NAV_MAX_CHILDREN} sub-menu per menu.`);
    childCount.set(d.parentId, n);
  }

  const supabase = await createClient();
  const { data: pageRows, error: pageErr } = await supabase
    .from("custom_pages")
    .select("id");
  if (pageErr)
    return fail(`Gagal memeriksa Halaman Khusus: ${pageErr.message}`);
  const pageIds = new Set((pageRows ?? []).map((r) => String(r.id)));

  const fixedSeen = new Set<string>();
  const order = new Map<string, number>();
  const rows: Row[] = [];
  let shown = 0;
  let customTop = 0;

  for (const d of input) {
    let label: string | null = null;
    let labelEn: string | null = null;
    let href: string | null = null;
    let pageId: string | null = null;
    let newTab = false;

    if (d.kind === "fixed") {
      if (d.parentId !== null)
        return fail("Menu tetap tidak boleh menjadi sub-menu.");
      if (
        !FIXED_MENU.some((f) => f.key === d.fixedKey) ||
        fixedSeen.has(String(d.fixedKey))
      )
        return fail("Daftar menu tetap tidak valid. Muat ulang halaman.");
      fixedSeen.add(String(d.fixedKey));
    } else if (d.kind === "custom") {
      label = String(d.label ?? "").trim();
      labelEn = String(d.labelEn ?? "").trim() || null;
      if (!label || label.length > LABEL_MAX)
        return fail(`Nama menu wajib diisi (maksimal ${LABEL_MAX} karakter).`);
      if (labelEn && labelEn.length > LABEL_MAX)
        return fail(`Nama Inggris "${label}" maksimal ${LABEL_MAX} karakter.`);
      if (d.parentId === null && ++customTop > NAV_MAX_CUSTOM)
        return fail(`Maksimal ${NAV_MAX_CUSTOM} menu custom.`);

      switch (d.dest) {
        case "none":
          if (d.parentId !== null || !(childCount.get(d.id) ?? 0))
            return fail(
              `Menu "${label}" perlu tujuan atau minimal satu sub-menu.`,
            );
          break;
        case "page":
          if (!UUID_RE.test(String(d.pageId)) || !pageIds.has(d.pageId))
            return fail(`Pilih Halaman Khusus untuk "${label}".`);
          pageId = d.pageId;
          break;
        case "site":
          if (!SITE_PATHS.some((p) => p.path === d.path))
            return fail(`Pilih halaman situs untuk "${label}".`);
          href = d.path;
          break;
        case "url": {
          const u = String(d.path ?? "").trim();
          if (!u || u.length > 500 || /\s/.test(u) || !HREF_RE.test(u))
            return fail(
              `Tautan "${label}" tidak valid. Awali dengan /, #, https://, mailto: atau tel:.`,
            );
          href = u;
          break;
        }
        default:
          return fail("Tujuan menu tidak valid.");
      }
      newTab = d.dest !== "none" && Boolean(d.newTab);
    } else {
      return fail("Jenis menu tidak dikenal.");
    }

    // Sub-menu selalu terbit; hanya menu tingkat atas yang bisa disembunyikan
    const visible = d.parentId !== null ? true : Boolean(d.visible);
    if (d.parentId === null && visible && ++shown > NAV_MAX_SHOWN)
      return fail(
        `Maksimal ${NAV_MAX_SHOWN} menu tampil di header (selain Beranda). Sembunyikan salah satu menu dulu.`,
      );

    const group = d.parentId ?? "top";
    const n = (order.get(group) ?? 0) + 1;
    order.set(group, n);
    rows.push({
      id: d.id,
      parent_id: d.parentId,
      kind: d.kind,
      fixed_key: d.kind === "fixed" ? d.fixedKey : null,
      label,
      label_en: labelEn,
      href,
      custom_page_id: pageId,
      open_new_tab: newTab,
      sort_order: n * 10,
      status: visible ? "published" : "draft",
    });
  }
  if (fixedSeen.size !== FIXED_MENU.length)
    return fail("Daftar menu tetap tidak lengkap. Muat ulang halaman.");

  const { error } = await supabase.rpc("save_nav_menu", { items: rows });
  if (error) return fail(`Gagal menyimpan: ${error.message}`);

  const rv = await revalidateWeb();
  revalidatePath("/pengaturan");
  return { ok: true, web: rv.ok };
}
