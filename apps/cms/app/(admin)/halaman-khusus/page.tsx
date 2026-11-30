import type { Metadata } from "next";
import Link from "next/link";
import { CONTENT_STATUS_LABEL, type ContentStatus } from "@erenos/shared";
import { DeletePageButton } from "@/components/pagebuilder/DeletePageButton";
import { BTN_OUTLINE, BTN_PRIMARY, CARD, PageHead } from "@/components/ui/form";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Halaman Khusus" };

type Row = {
  id: string;
  title: string;
  slug: string;
  status: ContentStatus;
  updated_at: string;
};

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default async function CustomPagesAdmin() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("custom_pages")
    .select("id, title, slug, status, updated_at")
    .order("updated_at", { ascending: false });
  const rows = (data ?? []) as unknown as Row[];

  return (
    <>
      <PageHead
        title="Halaman Khusus"
        subtitle="Halaman buatan sendiri di luar menu yang ada. Setiap halaman punya alamat /halaman/<alamat>."
        actions={
          <Link href="/halaman-khusus/baru" className={BTN_PRIMARY}>
            + Tambah halaman
          </Link>
        }
      />
      {error ? (
        <p className="text-sm text-red-700">
          Gagal memuat: {error.message} (sudah menjalankan migrasi
          custom_pages?)
        </p>
      ) : rows.length === 0 ? (
        <div className={`${CARD} text-sm text-muted`}>
          Belum ada Halaman Khusus. Klik &quot;Tambah halaman&quot; untuk
          membuat yang pertama.
        </div>
      ) : (
        <ul className={`${CARD} divide-y divide-line py-1`}>
          {rows.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-center gap-3 py-3 text-sm"
            >
              <div className="min-w-0 flex-1">
                <Link
                  href={`/halaman-khusus/${r.id}`}
                  className="block truncate font-semibold hover:underline"
                >
                  {r.title}
                </Link>
                <span className="text-xs text-muted">
                  /halaman/{r.slug} · diperbarui {fmtDate(r.updated_at)}
                </span>
              </div>
              <span className="rounded-full bg-soft px-2.5 py-1 text-xs font-semibold text-primary">
                {CONTENT_STATUS_LABEL[r.status] ?? r.status}
              </span>
              <Link
                href={`/halaman-khusus/${r.id}`}
                className={`${BTN_OUTLINE} !h-9 !px-3`}
              >
                Ubah
              </Link>
              <DeletePageButton id={r.id} title={r.title} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
