import type { Metadata } from "next";
import { MenuCardForm } from "@/components/content/MenuCardForm";
import { PageHead } from "@/components/ui/form";
import { getPickedMedia } from "@/lib/media-server";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Kartu menu Akademik" };

export default async function MenuCardPage() {
  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("academic_menu_card")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error || !row) {
    return (
      <>
        <PageHead title="Kartu menu Akademik" />
        <p className="text-sm text-red-700">
          {error ? `Gagal memuat: ${error.message}` : "Data kartu belum ada."}{" "}
          (sudah menjalankan migrasi 20261130000003_academic_menu_card.sql?)
        </p>
      </>
    );
  }

  return (
    <MenuCardForm
      values={{
        title: String(row.title ?? ""),
        title_en: String(row.title_en ?? ""),
        description: String(row.description ?? ""),
        description_en: String(row.description_en ?? ""),
      }}
      publish={row.status === "published"}
      media={await getPickedMedia(supabase, row.media_id)}
    />
  );
}
