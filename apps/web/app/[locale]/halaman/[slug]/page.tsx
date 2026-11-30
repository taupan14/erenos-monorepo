import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { normalizePage } from "@erenos/shared";
import { PageRenderer } from "@/components/custom-page/PageRenderer";
import { getCustomPage } from "@/lib/data";
import { alternatesFor } from "@/lib/i18n";
import { cleanHtml } from "@/lib/sanitize";
import { resolveLocale } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const row = await getCustomPage(slug);
  if (!row) return {};
  return {
    title: row.title,
    description: row.seo_description ?? undefined,
    alternates: alternatesFor(locale, `/halaman/${slug}`),
  };
}

/** Halaman Khusus yang diterbitkan dari CMS (menu Halaman Khusus). */
export default async function CustomPage({ params }: Props) {
  const { slug } = await params;
  await resolveLocale(params);
  const row = await getCustomPage(slug);
  if (!row) notFound();

  const page = normalizePage({
    title: row.title,
    theme: row.theme,
    blocks: row.blocks,
  });
  // HTML teks dari editor disaring di server sebelum dirender
  const safe = {
    ...page,
    blocks: page.blocks.map((b) =>
      b.type === "text" ? { ...b, html: cleanHtml(b.html) } : b,
    ),
  };
  return <PageRenderer page={safe} />;
}
