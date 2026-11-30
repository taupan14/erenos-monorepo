import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { normalizePage } from "@erenos/shared";
import { PageBuilder } from "@/components/pagebuilder/PageBuilder";
import { PageHead } from "@/components/ui/form";
import { UUID_RE } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Ubah Halaman Khusus" };

type Props = { params: Promise<{ id: string }> };

export default async function EditCustomPage({ params }: Props) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("custom_pages")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <>
        <PageHead title="Halaman Khusus" />
        <p className="text-sm text-red-700">Gagal memuat: {error.message}</p>
      </>
    );
  }
  if (!row) notFound();

  const page = normalizePage({
    title: row.title,
    theme: row.theme,
    blocks: row.blocks,
  });
  const webUrl = (process.env.WEB_URL ?? "").replace(/\/$/, "");

  return (
    <PageBuilder
      key={String(row.id)}
      initial={{
        id: String(row.id),
        title: String(row.title),
        slug: String(row.slug),
        seoDescription:
          typeof row.seo_description === "string" ? row.seo_description : "",
        status: String(row.status),
        theme: page.theme,
        blocks: page.blocks,
      }}
      webUrl={webUrl}
    />
  );
}
