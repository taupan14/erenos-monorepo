import { NavMenuEditor } from "@/components/settings/NavMenuEditor";
import {
  FIXED_MENU,
  buildNavTree,
  type NavDbRow,
  type NavPage,
} from "@/lib/nav-menu";
import { createClient } from "@/lib/supabase/server";

/** Bagian "Menu header" di Pengaturan: memuat menu + daftar Halaman Khusus, lalu menampilkan editor. */
export async function NavMenuPanel() {
  const supabase = await createClient();
  const [nav, pages] = await Promise.all([
    supabase
      .from("nav_items")
      .select(
        "id, parent_id, kind, fixed_key, label, label_en, href, custom_page_id, open_new_tab, sort_order, status",
      )
      .order("sort_order"),
    supabase
      .from("custom_pages")
      .select("id, title, slug, status")
      .order("title"),
  ]);

  if (nav.error) {
    return (
      <p className="min-w-0 flex-1 text-sm text-red-700">
        Gagal memuat menu: {nav.error.message} (sudah menjalankan migrasi
        nav_items?)
      </p>
    );
  }

  const rows = (nav.data ?? []) as unknown as NavDbRow[];
  const fixedCount = rows.filter((r) => r.kind === "fixed").length;
  if (fixedCount !== FIXED_MENU.length) {
    return (
      <p className="min-w-0 flex-1 text-sm text-red-700">
        Menu tetap belum lengkap ({fixedCount} dari {FIXED_MENU.length}).
        Jalankan migrasi 20261130000001_nav_items.sql.
      </p>
    );
  }

  const pageList: NavPage[] = (pages.data ?? []).map((p) => ({
    id: String(p.id),
    title: String(p.title),
    slug: String(p.slug),
    published: p.status === "published",
  }));

  return <NavMenuEditor initial={buildNavTree(rows)} pages={pageList} />;
}
