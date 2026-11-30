import type { Metadata } from "next";
import Link from "next/link";
import { CONTENT_STATUS_LABEL, type ContentStatus } from "@erenos/shared";
import { BTN_OUTLINE, BTN_PRIMARY, CARD, PageHead } from "@/components/ui/form";
import { typeLabel } from "@/lib/careers";
import { shortDate } from "@/lib/month";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Karir" };

type Row = {
  id: string;
  title: string;
  department: string | null;
  employment_type: string;
  deadline: string | null;
  status: ContentStatus;
};

export default async function CareersAdminPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("careers")
    .select("id, title, department, employment_type, deadline, status")
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as unknown as Row[];
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });

  return (
    <>
      <PageHead
        title="Karir"
        subtitle="Lowongan kerja yang tampil di menu Karir website."
        actions={
          <Link href="/karir/baru" className={BTN_PRIMARY}>
            + Tambah lowongan
          </Link>
        }
      />
      {error ? (
        <p className="text-sm text-red-700">
          Gagal memuat lowongan: {error.message} (sudah menjalankan migrasi
          careers?)
        </p>
      ) : rows.length === 0 ? (
        <div className={`${CARD} text-sm text-muted`}>Belum ada lowongan.</div>
      ) : (
        <ul className={`${CARD} divide-y divide-line py-1`}>
          {rows.map((r) => {
            const closed = r.deadline !== null && r.deadline < today;
            return (
              <li
                key={r.id}
                className="flex flex-wrap items-center gap-3 py-3 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/karir/${r.id}`}
                    className="block truncate font-semibold hover:underline"
                  >
                    {r.title}
                  </Link>
                  <span className="text-xs text-muted">
                    {typeLabel(r.employment_type)}
                    {r.department ? ` · ${r.department}` : ""}
                    {r.deadline ? ` · sampai ${shortDate(r.deadline)}` : ""}
                  </span>
                </div>
                {closed && (
                  <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    Ditutup
                  </span>
                )}
                <span className="rounded-full bg-soft px-2.5 py-1 text-xs font-semibold text-primary">
                  {CONTENT_STATUS_LABEL[r.status] ?? r.status}
                </span>
                <Link
                  href={`/karir/${r.id}`}
                  className={`${BTN_OUTLINE} !h-9 !px-3`}
                >
                  Ubah
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
