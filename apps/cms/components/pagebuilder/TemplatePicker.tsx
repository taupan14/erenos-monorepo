"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { TEMPLATES, slugify, templatePage } from "@erenos/shared";
import { createCustomPage } from "@/app/(admin)/halaman-khusus/actions";
import { BTN_OUTLINE, BTN_PRIMARY, CARD, INPUT } from "@/components/ui/form";

/** Lebar layar tiruan (px) untuk thumbnail; hasilnya diperkecil dengan CSS scale. */
const VIEW_W = 1280;
const THUMB_H = 340;

type Tpl = (typeof TEMPLATES)[number];

/**
 * Pratinjau memakai halaman pratinjau website asli (/id/halaman/preview) di iframe.
 * Alurnya sama dengan editor: iframe mengirim "cp-ready", lalu CMS membalas "cp-preview" berisi data halaman.
 */
function useFramePost(webOrigin: string, page: unknown) {
  const ref = useRef<HTMLIFrameElement>(null);
  const post = useCallback(() => {
    const w = ref.current?.contentWindow;
    if (w && webOrigin) w.postMessage({ type: "cp-preview", page }, webOrigin);
  }, [webOrigin, page]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (
        e.origin === webOrigin &&
        e.source === ref.current?.contentWindow &&
        (e.data as { type?: string } | null)?.type === "cp-ready"
      )
        post();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [webOrigin, post]);

  return { ref, post };
}

function useTemplatePage(tpl: Tpl) {
  // templatePage() membuat id blok acak, jadi dihitung sekali per kartu
  return useMemo(() => ({ title: tpl.label, ...templatePage(tpl.key) }), [tpl]);
}

function Thumb({
  tpl,
  webUrl,
  webOrigin,
}: {
  tpl: Tpl;
  webUrl: string;
  webOrigin: string;
}) {
  const page = useTemplatePage(tpl);
  const { ref, post } = useFramePost(webOrigin, page);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.max(el.clientWidth / VIEW_W, 0.1));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={box}
      className="relative overflow-hidden rounded-xl border border-line bg-white"
      style={{ height: THUMB_H }}
    >
      <iframe
        ref={ref}
        title={`Pratinjau ${tpl.label}`}
        src={`${webUrl}/id/halaman/preview`}
        loading="lazy"
        tabIndex={-1}
        onLoad={post}
        className="pointer-events-none absolute left-0 top-0 border-0 bg-white"
        style={{
          width: VIEW_W,
          height: THUMB_H / scale,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      />
    </div>
  );
}

function FullPreview({
  tpl,
  webUrl,
  webOrigin,
  onClose,
}: {
  tpl: Tpl;
  webUrl: string;
  webOrigin: string;
  onClose: () => void;
}) {
  const page = useTemplatePage(tpl);
  const { ref, post } = useFramePost(webOrigin, page);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau ${tpl.label}`}
      className="fixed inset-0 z-50 flex flex-col bg-black/60 p-4 sm:p-8"
    >
      <div className="mx-auto flex min-h-0 w-full max-w-[1200px] flex-1 flex-col overflow-hidden rounded-2xl bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <p className="truncate text-sm font-semibold">{tpl.label}</p>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className={BTN_OUTLINE}
          >
            Tutup
          </button>
        </div>
        <iframe
          ref={ref}
          title={`Pratinjau penuh ${tpl.label}`}
          src={`${webUrl}/id/halaman/preview`}
          onLoad={post}
          className="min-h-0 w-full flex-1 border-0"
        />
      </div>
    </div>
  );
}

function UseButton({ value, label }: { value: string; label: string }) {
  const { pending, data } = useFormStatus();
  const mine = pending && data?.get("template") === value;
  return (
    <button
      type="submit"
      name="template"
      value={value}
      disabled={pending}
      className={BTN_PRIMARY}
    >
      {mine ? "Membuat halaman…" : label}
    </button>
  );
}

export function TemplatePicker({ webUrl }: { webUrl: string }) {
  const [title, setTitle] = useState("");
  const [full, setFull] = useState<Tpl | null>(null);
  const closeFull = useCallback(() => setFull(null), []);
  const webOrigin = useMemo(() => {
    try {
      return webUrl ? new URL(webUrl).origin : "";
    } catch {
      return "";
    }
  }, [webUrl]);
  const auto = slugify(title, 60);

  return (
    <form action={createCustomPage}>
      <div className={`${CARD} mb-4`}>
        <label htmlFor="pg-new-title" className="text-sm font-medium">
          Judul halaman <span className="text-red-700">*</span>
        </label>
        <input
          id="pg-new-title"
          name="title"
          required
          maxLength={150}
          autoComplete="off"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          // Enter tidak boleh mengirim form: template harus dipilih lewat tombolnya
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
          placeholder="Contoh: Pendaftaran Siswa Baru 2027"
          className={`${INPUT} mt-1`}
        />
        <p className="mt-1 text-xs text-muted">
          Alamat dibuat otomatis dari judul:{" "}
          <span className="font-semibold">/halaman/{auto || "…"}</span>. Bila
          sudah dipakai halaman lain, ditambah angka. Bisa diubah di editor
          selama halaman masih draf.
        </p>
      </div>

      {!webOrigin && (
        <p className="mb-3 text-sm text-red-700">
          Pratinjau template butuh WEB_URL di environment CMS (mis.
          http://localhost:3000). Anda tetap bisa memilih template.
        </p>
      )}

      <ul className="grid gap-4 md:grid-cols-2">
        {TEMPLATES.map((t) => (
          <li key={t.key} className={CARD}>
            {t.key === "blank" ? (
              <div
                className="flex items-center justify-center rounded-xl border-2 border-dashed border-line text-sm text-muted"
                style={{ height: THUMB_H }}
              >
                Halaman kosong, tanpa blok
              </div>
            ) : webOrigin ? (
              <Thumb tpl={t} webUrl={webUrl} webOrigin={webOrigin} />
            ) : (
              <div
                className="flex items-center justify-center rounded-xl bg-soft text-sm text-muted"
                style={{ height: THUMB_H }}
              >
                Pratinjau belum tersedia
              </div>
            )}
            <h2 className="mt-4 font-serif text-xl font-semibold text-deep">
              {t.label}
            </h2>
            <p className="mb-4 mt-1 text-sm text-muted">{t.text}</p>
            <div className="flex flex-wrap items-center gap-2.5">
              <UseButton
                value={t.key}
                label={
                  t.key === "blank"
                    ? "Pakai halaman kosong"
                    : "Pakai template ini"
                }
              />
              {t.key !== "blank" && webOrigin && (
                <button
                  type="button"
                  className={BTN_OUTLINE}
                  onClick={() => setFull(t)}
                >
                  Pratinjau penuh
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {full && (
        <FullPreview
          tpl={full}
          webUrl={webUrl}
          webOrigin={webOrigin}
          onClose={closeFull}
        />
      )}
    </form>
  );
}
