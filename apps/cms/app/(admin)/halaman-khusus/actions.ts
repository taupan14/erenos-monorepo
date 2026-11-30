"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  RESERVED_SLUGS,
  TEMPLATES,
  normalizePage,
  slugify,
  templatePage,
} from "@erenos/shared";
import { getCurrentStaff } from "@/lib/auth";
import { UUID_RE } from "@/lib/media";
import { revalidateWeb } from "@/lib/revalidate";
import { createClient } from "@/lib/supabase/server";

export type SaveInput = {
  id: string;
  title: string;
  slug: string;
  seoDescription: string;
  status: string;
  theme: unknown;
  blocks: unknown;
};
export type SaveResult =
  | { ok: true; status: string; slug: string }
  | { ok: false; error: string };

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** Panjang dasar alamat otomatis; menyisakan ruang untuk akhiran -2, -3, … (batas DB 80). */
const AUTO_SLUG_MAX = 60;

type Db = Awaited<ReturnType<typeof createClient>>;

function failNew(msg: string): never {
  redirect(`/halaman-khusus/baru?galat=${encodeURIComponent(msg)}`);
}

async function uniqueSlug(supabase: Db, base: string): Promise<string> {
  let root = base || "halaman";
  if (RESERVED_SLUGS.includes(root)) root = `${root}-halaman`;
  const { data } = await supabase
    .from("custom_pages")
    .select("slug")
    .like("slug", `${root}%`);
  const taken = new Set((data ?? []).map((r) => String(r.slug)));
  if (!taken.has(root)) return root;
  for (let i = 2; i < 1000; i++)
    if (!taken.has(`${root}-${i}`)) return `${root}-${i}`;
  return `${root}-${Date.now()}`;
}

/** Membuat Halaman Khusus baru (draf) dari judul + template; alamat dibuat otomatis dari judul. */
export async function createCustomPage(fd: FormData): Promise<void> {
  if (!(await getCurrentStaff())) redirect("/login?error=akses");
  const key = String(fd.get("template") ?? "");
  const title = String(fd.get("title") ?? "").trim();
  if (!TEMPLATES.some((t) => t.key === key)) failNew("Template tidak dikenal.");
  if (!title || title.length > 150)
    failNew("Isi judul halaman (maksimal 150 karakter), lalu pilih template.");

  const supabase = await createClient();
  const { theme, blocks } = templatePage(key);
  const slug = await uniqueSlug(supabase, slugify(title, AUTO_SLUG_MAX));
  const { data, error } = await supabase
    .from("custom_pages")
    .insert({ slug, title, template: key, theme, blocks, status: "draft" })
    .select("id")
    .single();
  if (error) failNew(`Gagal membuat halaman: ${error.message}`);

  revalidatePath("/halaman-khusus");
  redirect(`/halaman-khusus/${data.id}`);
}

export async function saveCustomPage(input: SaveInput): Promise<SaveResult> {
  if (!(await getCurrentStaff()))
    return {
      ok: false,
      error: "Sesi berakhir. Muat ulang halaman dan masuk kembali.",
    };
  if (!UUID_RE.test(input.id)) return { ok: false, error: "ID tidak valid." };

  const title = input.title.trim();
  // Alamat kosong → dibuat dari judul
  const slug = (
    input.slug.trim() || slugify(title, AUTO_SLUG_MAX)
  ).toLowerCase();
  const seo = input.seoDescription.trim();
  if (!title || title.length > 150)
    return {
      ok: false,
      error: "Judul halaman wajib diisi (maks. 150 karakter).",
    };
  if (!SLUG_RE.test(slug) || slug.length > 80)
    return {
      ok: false,
      error:
        "Alamat hanya huruf kecil, angka, dan tanda hubung (maks. 80 karakter).",
    };
  if (RESERVED_SLUGS.includes(slug))
    return {
      ok: false,
      error: `Alamat "${slug}" dicadangkan sistem. Pilih alamat lain.`,
    };
  if (seo.length > 160)
    return { ok: false, error: "Deskripsi SEO maksimal 160 karakter." };
  if (input.status !== "draft" && input.status !== "published")
    return { ok: false, error: "Status tidak valid." };

  const page = normalizePage({
    title,
    theme: input.theme,
    blocks: input.blocks,
  });
  if (input.status === "published" && page.blocks.length === 0) {
    return {
      ok: false,
      error: "Tambahkan minimal satu blok sebelum menerbitkan.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("custom_pages")
    .update({
      title,
      slug,
      seo_description: seo || null,
      status: input.status,
      theme: page.theme,
      blocks: page.blocks,
    })
    .eq("id", input.id)
    .select("id");
  if (error) {
    return {
      ok: false,
      error:
        error.code === "23505"
          ? "Alamat itu sudah dipakai halaman lain. Ubah alamatnya di tab Halaman."
          : `Gagal menyimpan: ${error.message}`,
    };
  }
  if (!data?.length)
    return {
      ok: false,
      error: "Halaman tidak ditemukan atau tidak ada hak akses.",
    };

  await revalidateWeb();
  revalidatePath("/halaman-khusus");
  return { ok: true, status: input.status, slug };
}

export async function deleteCustomPage(
  id: string,
): Promise<{ error: string } | void> {
  if (!(await getCurrentStaff()))
    return { error: "Sesi berakhir. Masuk kembali." };
  if (!UUID_RE.test(id)) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("custom_pages")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) return { error: `Gagal menghapus: ${error.message}` };
  if (!data?.length)
    return { error: "Halaman tidak ditemukan atau tidak ada hak akses." };
  await revalidateWeb();
  revalidatePath("/halaman-khusus");
  redirect("/halaman-khusus");
}
