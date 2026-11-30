"use client";

import Link from "next/link";
import { useActionState, useEffect, useState, useTransition } from "react";
import { CONTENT_STATUSES, CONTENT_STATUS_LABEL } from "@erenos/shared";
import {
  deleteCareer,
  saveCareer,
  type CareerState,
} from "@/app/(admin)/karir/actions";
import { RichEditor } from "@/components/editor/RichEditor";
import { BTN_OUTLINE, BTN_PRIMARY, CARD, INPUT } from "@/components/ui/form";
import { APPLY_HINT, APPLY_TYPES, EMPLOYMENT_TYPES } from "@/lib/careers";

export type CareerItem = {
  id: string;
  slug: string;
  title: string;
  title_en: string;
  department: string;
  department_en: string;
  summary: string;
  summary_en: string;
  location: string;
  location_en: string;
  description: string;
  description_en: string;
  requirements: string;
  requirements_en: string;
  employment_type: string;
  deadline: string;
  apply_type: string;
  apply_target: string;
  status: string;
};

type TextName =
  | "title"
  | "title_en"
  | "department"
  | "department_en"
  | "summary"
  | "summary_en"
  | "location"
  | "location_en";

export function CareerForm({
  item,
  saved,
}: {
  item: CareerItem | null;
  saved?: boolean;
}) {
  const [state, action, pending] = useActionState<CareerState, FormData>(
    saveCareer,
    { status: "idle", nonce: 0 },
  );
  const [deleting, startDelete] = useTransition();
  const [delError, setDelError] = useState<string | null>(null);
  const [tab, setTab] = useState<"id" | "en">("id");
  const [applyType, setApplyType] = useState(item?.apply_type ?? "email");
  const busy = pending || deleting;
  const v = (n: string, fb = "") =>
    state.values?.[n] ?? (item as Record<string, string> | null)?.[n] ?? fb;
  const err = (n: string) => state.fieldErrors?.[n];
  const k = (n: string) => `${n}-${state.nonce}`;
  const message =
    state.message ?? (saved ? "Lowongan dibuat." : (delError ?? ""));

  useEffect(() => {
    const names = Object.keys(state.fieldErrors ?? {});
    if (names.length)
      setTab(names.some((n) => !n.endsWith("_en")) ? "id" : "en");
  }, [state]);

  const text = (
    name: TextName,
    label: string,
    opts: { area?: boolean; required?: boolean } = {},
  ) => (
    <div key={name}>
      <label htmlFor={name} className="text-sm font-medium">
        {label}
        {opts.required && <span className="text-red-700"> *</span>}
      </label>
      <div className="mt-1">
        {opts.area ? (
          <textarea
            key={k(name)}
            id={name}
            name={name}
            rows={3}
            defaultValue={v(name)}
            aria-invalid={err(name) ? true : undefined}
            className={`${INPUT} h-auto py-2`}
          />
        ) : (
          <input
            key={k(name)}
            id={name}
            name={name}
            defaultValue={v(name)}
            aria-invalid={err(name) ? true : undefined}
            className={INPUT}
          />
        )}
      </div>
      {err(name) && <p className="mt-1 text-sm text-red-700">{err(name)}</p>}
    </div>
  );

  const rich = (
    name: "description" | "requirements" | "description_en" | "requirements_en",
    label: string,
  ) => (
    <div key={name}>
      <p className="mb-1 text-sm font-medium">{label}</p>
      <RichEditor
        name={name}
        initialHtml={(item?.[name] as string | undefined) ?? ""}
      />
      {err(name) && <p className="mt-1 text-sm text-red-700">{err(name)}</p>}
    </div>
  );

  const tabCls = (on: boolean) =>
    `border-b-[3px] px-4 py-2.5 text-sm font-semibold ${on ? "border-primary text-primary" : "border-transparent text-muted"}`;

  return (
    <form action={action}>
      <input type="hidden" name="id" value={item?.id ?? ""} />

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">
            <Link href="/karir" className="underline">
              ← Karir
            </Link>
          </p>
          <h1 className="font-serif text-3xl font-semibold text-deep">
            {item ? "Ubah lowongan" : "Tambah lowongan"}
          </h1>
        </div>
        <div className="flex gap-2.5">
          <button
            type="submit"
            name="intent"
            value="save"
            disabled={busy}
            className={BTN_OUTLINE}
          >
            {pending ? "Menyimpan…" : "Simpan"}
          </button>
          <button
            type="submit"
            name="intent"
            value="publish"
            disabled={busy}
            className={BTN_PRIMARY}
          >
            Terbitkan
          </button>
        </div>
      </div>

      <p
        role="status"
        aria-live="polite"
        className={`mb-4 min-h-5 text-sm ${state.status === "error" || delError ? "text-red-700" : "text-green-700"}`}
      >
        {message}
      </p>

      <div className="flex flex-col items-start gap-4 lg:flex-row">
        <div className={`${CARD} w-full min-w-0 lg:flex-[2]`}>
          <div
            role="tablist"
            aria-label="Bahasa"
            className="mb-5 flex gap-1 border-b border-line"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "id"}
              className={tabCls(tab === "id")}
              onClick={() => setTab("id")}
            >
              Indonesia
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "en"}
              className={tabCls(tab === "en")}
              onClick={() => setTab("en")}
            >
              English
            </button>
          </div>
          <div hidden={tab !== "id"} className="space-y-5">
            {text("title", "Judul lowongan", { required: true })}
            {text("department", "Unit / jenjang (mis. SD, Tata Usaha)")}
            {text("location", "Lokasi")}
            {text("summary", "Ringkasan singkat", { area: true })}
            {rich("description", "Deskripsi pekerjaan")}
            {rich("requirements", "Persyaratan")}
          </div>
          <div hidden={tab !== "en"} className="space-y-5">
            {text("title_en", "Job title (English)")}
            {text("department_en", "Department / level (English)")}
            {text("location_en", "Location (English)")}
            {text("summary_en", "Short summary (English)", { area: true })}
            {rich("description_en", "Job description (English)")}
            {rich("requirements_en", "Requirements (English)")}
          </div>
        </div>

        <div className="w-full space-y-4 lg:flex-1">
          <div className={`${CARD} space-y-4`}>
            <div>
              <label htmlFor="status" className="text-sm font-medium">
                Status
              </label>
              <select
                key={k("status")}
                id="status"
                name="status"
                defaultValue={v("status", "draft")}
                className={`${INPUT} mt-1`}
              >
                {CONTENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {CONTENT_STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="employment_type" className="text-sm font-medium">
                Tipe pekerjaan
              </label>
              <select
                key={k("employment_type")}
                id="employment_type"
                name="employment_type"
                defaultValue={v("employment_type", "full_time")}
                className={`${INPUT} mt-1`}
              >
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="deadline" className="text-sm font-medium">
                Batas pendaftaran
              </label>
              <input
                key={k("deadline")}
                id="deadline"
                name="deadline"
                type="date"
                defaultValue={v("deadline")}
                className={`${INPUT} mt-1`}
              />
              <p className="mt-1 text-xs text-muted">
                Kosong = dibuka sampai posisi terisi. Setelah lewat, lowongan
                hilang dari daftar dan tombol Lamar dinonaktifkan.
              </p>
              {err("deadline") && (
                <p className="mt-1 text-sm text-red-700">{err("deadline")}</p>
              )}
            </div>
          </div>

          <div className={`${CARD} space-y-4`}>
            <p className="text-sm font-semibold">Tombol "Lamar"</p>
            <div>
              <label htmlFor="apply_type" className="text-sm font-medium">
                Dihubungkan ke
              </label>
              <select
                id="apply_type"
                name="apply_type"
                value={applyType}
                onChange={(e) => setApplyType(e.target.value)}
                className={`${INPUT} mt-1`}
              >
                {APPLY_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="apply_target" className="text-sm font-medium">
                Tujuan
              </label>
              <input
                key={k("apply_target")}
                id="apply_target"
                name="apply_target"
                defaultValue={v("apply_target")}
                aria-invalid={err("apply_target") ? true : undefined}
                className={`${INPUT} mt-1`}
              />
              <p className="mt-1 text-xs text-muted">{APPLY_HINT[applyType]}</p>
              {err("apply_target") && (
                <p className="mt-1 text-sm text-red-700">
                  {err("apply_target")}
                </p>
              )}
            </div>
          </div>

          {item && (
            <>
              <p className="text-xs text-muted">
                Alamat di website: <code>/karir/{item.slug}</code>
              </p>
              <button
                type="button"
                disabled={busy}
                className="text-sm font-semibold text-red-700 underline disabled:opacity-60"
                onClick={() => {
                  if (!window.confirm("Hapus lowongan ini secara permanen?"))
                    return;
                  startDelete(async () => {
                    const r = await deleteCareer(item.id);
                    if (r?.error) setDelError(r.error);
                  });
                }}
              >
                Hapus lowongan
              </button>
            </>
          )}
        </div>
      </div>
    </form>
  );
}
