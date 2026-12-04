"use server";

import { getCurrentStaff } from "@/lib/auth";
import { UUID_RE } from "@/lib/media";
import { revalidateWeb } from "@/lib/revalidate";
import { createClient } from "@/lib/supabase/server";

export type MenuCardState = {
  status: "idle" | "ok" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
  nonce: number;
};

const LIMITS: Record<string, number> = {
  title: 60,
  title_en: 60,
  description: 200,
  description_en: 200,
};

/** Menyimpan kartu "Jenjang Pendidikan" di mega menu Akademik (satu baris, id = 1). */
export async function saveMenuCard(
  prev: MenuCardState,
  fd: FormData,
): Promise<MenuCardState> {
  const nonce = prev.nonce + 1;
  if (!(await getCurrentStaff()))
    return {
      status: "error",
      message: "Sesi berakhir. Muat ulang halaman dan masuk kembali.",
      nonce,
    };

  const get = (n: string) => String(fd.get(n) ?? "").trim();
  const v = {
    title: get("title"),
    title_en: get("title_en"),
    description: get("description"),
    description_en: get("description_en"),
    media_id: get("media_id"),
  };
  const publish = fd.get("publish") === "on";

  const errors: Record<string, string> = {};
  if (!v.title) errors.title = "Judul wajib diisi.";
  for (const [k, max] of Object.entries(LIMITS)) {
    if ((v as Record<string, string>)[k]!.length > max)
      errors[k] = `Maksimal ${max} karakter.`;
  }
  if (v.media_id && !UUID_RE.test(v.media_id))
    errors.media_id = "Pilihan foto tidak valid.";
  if (Object.keys(errors).length > 0)
    return {
      status: "error",
      message: "Periksa kembali isian yang ditandai.",
      fieldErrors: errors,
      nonce,
    };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("academic_menu_card")
    .update({
      title: v.title,
      title_en: v.title_en || null,
      description: v.description,
      description_en: v.description_en || null,
      media_id: v.media_id || null,
      status: publish ? "published" : "draft",
    })
    .eq("id", 1)
    .select("id");
  if (error)
    return {
      status: "error",
      message: `Gagal menyimpan: ${error.message}`,
      nonce,
    };
  if (!data?.length)
    return {
      status: "error",
      message:
        "Data kartu belum ada. Jalankan migrasi 20261130000003_academic_menu_card.sql.",
      nonce,
    };

  const rv = await revalidateWeb();
  const base = publish
    ? "Tersimpan dan dipakai di website."
    : "Tersimpan sebagai draf. Website tetap memakai teks bawaan.";
  return {
    status: "ok",
    message: rv.ok
      ? `${base} Website sudah diperbarui.`
      : `${base} Website akan ikut berubah dalam sekitar 5 menit.`,
    nonce,
  };
}
