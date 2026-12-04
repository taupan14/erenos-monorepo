"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  saveMenuCard,
  type MenuCardState,
} from "@/app/(admin)/konten/jenjang/kartu-menu/actions";
import { MediaPicker, type PickedMedia } from "@/components/media/MediaPicker";
import { BTN_PRIMARY, CARD, INPUT } from "@/components/ui/form";

type Values = {
  title: string;
  title_en: string;
  description: string;
  description_en: string;
};

/** Mengubah kartu besar "Jenjang Pendidikan" di mega menu Akademik (judul, teks Indonesia/English, foto). */
export function MenuCardForm({
  values,
  publish,
  media,
}: {
  values: Values;
  publish: boolean;
  media: PickedMedia | null;
}) {
  const [state, action, pending] = useActionState<MenuCardState, FormData>(
    saveMenuCard,
    { status: "idle", nonce: 0 },
  );
  const [v, setV] = useState<Values>(values);
  const [on, setOn] = useState(publish);
  const set =
    (k: keyof Values) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setV((x) => ({ ...x, [k]: e.target.value }));
  const err = (n: string) => state.fieldErrors?.[n];

  const field = (
    name: keyof Values,
    label: string,
    max: number,
    area = false,
    required = false,
  ) => (
    <div>
      <label htmlFor={`mc-${name}`} className="text-sm font-medium">
        {label}
        {required && <span className="text-red-700"> *</span>}
      </label>
      {area ? (
        <textarea
          id={`mc-${name}`}
          name={name}
          rows={3}
          maxLength={max}
          value={v[name]}
          onChange={set(name)}
          className={`${INPUT} mt-1 h-auto py-2`}
        />
      ) : (
        <input
          id={`mc-${name}`}
          name={name}
          maxLength={max}
          value={v[name]}
          onChange={set(name)}
          className={`${INPUT} mt-1`}
        />
      )}
      <p className="mt-1 text-xs text-muted">
        {err(name) ? (
          <span className="text-red-700">{err(name)}</span>
        ) : (
          `${v[name].length}/${max} karakter`
        )}
      </p>
    </div>
  );

  return (
    <form action={action}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">
            <Link href="/konten/jenjang" className="underline">
              ← Jenjang
            </Link>
          </p>
          <h1 className="font-serif text-3xl font-semibold text-deep">
            Kartu menu Akademik
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Kartu besar di sebelah kiri menu Akademik di header website. Judul,
            teks, dan foto dapat diubah di sini.
          </p>
        </div>
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {pending ? "Menyimpan…" : "Simpan"}
        </button>
      </div>

      <p
        role="status"
        aria-live="polite"
        className={`mb-4 min-h-5 text-sm ${state.status === "error" ? "text-red-700" : "text-green-700"}`}
      >
        {state.message}
      </p>

      <div className="flex flex-col items-start gap-4 lg:flex-row">
        <div className="w-full min-w-0 space-y-4 lg:flex-[2]">
          <div className={`${CARD} space-y-5`}>
            <div className="grid gap-5 sm:grid-cols-2">
              {field("title", "Judul (Indonesia)", 60, false, true)}
              {field("title_en", "Title (English)", 60)}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {field("description", "Teks (Indonesia)", 200, true)}
              {field("description_en", "Text (English)", 200, true)}
            </div>
            <p className="text-xs text-muted">
              Kolom English yang dikosongkan memakai teks Indonesia.
            </p>
          </div>

          <div
            className="rounded-2xl bg-[#eef3fb] p-[18px]"
            aria-label="Pratinjau teks kartu"
          >
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
              Pratinjau teks
            </p>
            <b className="mb-1.5 block text-[15px] text-deep">
              {v.title || "Judul kartu"}
            </b>
            <p className="max-w-[75%] text-[13px] leading-relaxed text-muted">
              {v.description || "Teks kartu"}
            </p>
          </div>
        </div>

        <div className="w-full space-y-4 lg:flex-1">
          <div className={CARD}>
            <label className="flex items-start gap-3 text-sm font-medium">
              <input
                type="checkbox"
                name="publish"
                checked={on}
                onChange={(e) => setOn(e.target.checked)}
                className="mt-0.5 h-5 w-5 accent-primary"
              />
              <span>
                Pakai kartu ini di website
                <span className="mt-1 block text-xs font-normal text-muted">
                  Bila tidak dicentang, website memakai teks bawaan (draf).
                </span>
              </span>
            </label>
          </div>
          <div className={CARD}>
            <p className="mb-2 text-sm font-medium">Foto kartu</p>
            <MediaPicker name="media_id" initial={media} />
            <p className="mt-2 text-xs text-muted">
              Tanpa foto, kartu menampilkan kotak “Foto siswa” seperti sekarang.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
