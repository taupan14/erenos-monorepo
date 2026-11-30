import type { Metadata } from "next";
import Link from "next/link";
import { TemplatePicker } from "@/components/pagebuilder/TemplatePicker";
import { BTN_OUTLINE, PageHead } from "@/components/ui/form";

export const metadata: Metadata = { title: "Tambah Halaman Khusus" };

type Props = { searchParams: Promise<{ galat?: string }> };

export default async function NewCustomPage({ searchParams }: Props) {
  const { galat } = await searchParams;
  const webUrl = (process.env.WEB_URL ?? "").replace(/\/$/, "");

  return (
    <>
      <PageHead
        title="Tambah halaman"
        subtitle="Isi judul, lalu pilih template sebagai titik awal. Semua blok tetap bisa diubah di editor."
        actions={
          <Link href="/halaman-khusus" className={BTN_OUTLINE}>
            Kembali ke daftar
          </Link>
        }
      />
      {galat && (
        <p role="alert" className="mb-4 text-sm text-red-700">
          {galat}
        </p>
      )}
      <TemplatePicker webUrl={webUrl} />
    </>
  );
}
