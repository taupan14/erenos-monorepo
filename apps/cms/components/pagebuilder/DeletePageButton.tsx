"use client";

import { useState, useTransition } from "react";
import { deleteCustomPage } from "@/app/(admin)/halaman-khusus/actions";

/** Tombol hapus di daftar Halaman Khusus (dengan konfirmasi). */
export function DeletePageButton({ id, title }: { id: string; title: string }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);

  return (
    <>
      <button
        type="button"
        disabled={pending}
        aria-label={`Hapus halaman ${title}`}
        className="text-xs font-semibold text-red-700 underline disabled:opacity-60"
        onClick={() => {
          if (
            !window.confirm(
              `Hapus "${title}" secara permanen? Alamatnya tidak lagi bisa dibuka.`,
            )
          )
            return;
          start(async () => {
            const r = await deleteCustomPage(id);
            if (r?.error) setErr(r.error);
          });
        }}
      >
        {pending ? "Menghapus…" : "Hapus"}
      </button>
      {err && (
        <span role="alert" className="basis-full text-xs text-red-700">
          {err}
        </span>
      )}
    </>
  );
}
