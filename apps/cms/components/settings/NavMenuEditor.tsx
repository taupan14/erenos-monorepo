"use client";

import { useEffect, useState, useTransition } from "react";
import { saveNavMenu } from "@/app/(admin)/pengaturan/menu-actions";
import { BTN_OUTLINE, BTN_PRIMARY, CARD, INPUT } from "@/components/ui/form";
import {
  FIXED_MENU,
  LABEL_MAX,
  NAV_MAX_CHILDREN,
  NAV_MAX_CUSTOM,
  NAV_MAX_SHOWN,
  SITE_PATHS,
  flattenNav,
  type DestKind,
  type NavDraft,
  type NavPage,
  type NavTop,
} from "@/lib/nav-menu";

const move = <T,>(arr: T[], i: number, d: number): T[] => {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j] as T, next[i] as T];
  return next;
};

const nameOf = (d: NavDraft) =>
  d.kind === "fixed"
    ? (FIXED_MENU.find((f) => f.key === d.fixedKey)?.label ?? "")
    : d.label.trim() || "(belum diberi nama)";

function destText(d: NavDraft, pages: NavPage[]) {
  if (d.dest === "page") {
    const p = pages.find((x) => x.id === d.pageId);
    if (!p) return "Halaman Khusus belum dipilih";
    return `Halaman Khusus: ${p.title}${p.published ? "" : " (draf, belum tampil)"}`;
  }
  if (d.dest === "site") return `Halaman situs: ${d.path}`;
  if (d.dest === "url")
    return d.path ? `Tautan: ${d.path}` : "Tautan belum diisi";
  return "Hanya membuka sub-menu";
}

const newDraft = (parentId: string | null, pages: NavPage[]): NavDraft => ({
  id: crypto.randomUUID(),
  parentId,
  kind: "custom",
  fixedKey: null,
  label: "",
  labelEn: "",
  dest: pages.length > 0 ? "page" : "url",
  pageId: "",
  path: "",
  newTab: false,
  visible: true,
});

/** Nama (ID/EN), tujuan, dan opsi tab baru untuk satu menu custom atau sub-menu. */
function MenuFields({
  d,
  pages,
  allowNone,
  onChange,
}: {
  d: NavDraft;
  pages: NavPage[];
  allowNone: boolean;
  onChange: (patch: Partial<NavDraft>) => void;
}) {
  const setDest = (dest: DestKind) =>
    onChange({
      dest,
      pageId: "",
      path: dest === "site" ? (SITE_PATHS[0]?.path ?? "/") : "",
    });

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${d.id}-label`} className="text-sm font-medium">
            Nama menu (Indonesia) <span className="text-red-700">*</span>
          </label>
          <input
            id={`${d.id}-label`}
            value={d.label}
            maxLength={LABEL_MAX}
            onChange={(e) => onChange({ label: e.target.value })}
            className={`${INPUT} mt-1`}
          />
        </div>
        <div>
          <label htmlFor={`${d.id}-label-en`} className="text-sm font-medium">
            Menu name (English)
          </label>
          <input
            id={`${d.id}-label-en`}
            value={d.labelEn}
            maxLength={LABEL_MAX}
            onChange={(e) => onChange({ labelEn: e.target.value })}
            className={`${INPUT} mt-1`}
          />
          <p className="mt-1 text-xs text-muted">
            Kosong = memakai nama Indonesia.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${d.id}-dest`} className="text-sm font-medium">
            Tujuan
          </label>
          <select
            id={`${d.id}-dest`}
            value={d.dest}
            onChange={(e) => setDest(e.target.value as DestKind)}
            className={`${INPUT} mt-1`}
          >
            {allowNone && (
              <option value="none">
                Tanpa tautan (hanya membuka sub-menu)
              </option>
            )}
            <option value="page">Halaman Khusus</option>
            <option value="site">Halaman situs</option>
            <option value="url">Tautan bebas</option>
          </select>
        </div>
        <div>
          {d.dest === "page" && (
            <>
              <label htmlFor={`${d.id}-page`} className="text-sm font-medium">
                Pilih Halaman Khusus
              </label>
              <select
                id={`${d.id}-page`}
                value={d.pageId}
                onChange={(e) => onChange({ pageId: e.target.value })}
                className={`${INPUT} mt-1`}
              >
                <option value="">Pilih halaman…</option>
                {pages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                    {p.published ? "" : " (draf)"}
                  </option>
                ))}
              </select>
              {pages.length === 0 && (
                <p className="mt-1 text-xs text-muted">
                  Belum ada Halaman Khusus. Buat dulu di menu Halaman Khusus.
                </p>
              )}
              {d.pageId &&
                pages.find((p) => p.id === d.pageId)?.published === false && (
                  <p className="mt-1 text-xs text-amber-800">
                    Halaman ini masih draf: menu baru tampil setelah halamannya
                    diterbitkan.
                  </p>
                )}
            </>
          )}
          {d.dest === "site" && (
            <>
              <label htmlFor={`${d.id}-site`} className="text-sm font-medium">
                Halaman situs
              </label>
              <select
                id={`${d.id}-site`}
                value={d.path}
                onChange={(e) => onChange({ path: e.target.value })}
                className={`${INPUT} mt-1`}
              >
                {SITE_PATHS.map((p) => (
                  <option key={p.path} value={p.path}>
                    {p.label} ({p.path})
                  </option>
                ))}
              </select>
            </>
          )}
          {d.dest === "url" && (
            <>
              <label htmlFor={`${d.id}-url`} className="text-sm font-medium">
                Tautan
              </label>
              <input
                id={`${d.id}-url`}
                value={d.path}
                maxLength={500}
                placeholder="/halaman-lain atau https://…"
                onChange={(e) => onChange({ path: e.target.value })}
                className={`${INPUT} mt-1`}
              />
            </>
          )}
        </div>
      </div>

      {d.dest !== "none" && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={d.newTab}
            onChange={(e) => onChange({ newTab: e.target.checked })}
            className="h-4 w-4 accent-primary"
          />
          Buka di tab baru
        </label>
      )}
    </div>
  );
}

export function NavMenuEditor({
  initial,
  pages,
}: {
  initial: NavTop[];
  pages: NavPage[];
}) {
  const [top, setTop] = useState<NavTop[]>(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [openId, setOpenId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const shown = top.filter((t) => t.visible).length;
  const customCount = top.filter((t) => t.kind === "custom").length;
  const dirty = JSON.stringify(top) !== saved;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const patchTop = (id: string, patch: Partial<NavDraft>) =>
    setTop((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const patchChild = (pid: string, cid: string, patch: Partial<NavDraft>) =>
    setTop((ts) =>
      ts.map((t) =>
        t.id === pid
          ? {
              ...t,
              children: t.children.map((c) =>
                c.id === cid ? { ...c, ...patch } : c,
              ),
            }
          : t,
      ),
    );

  const setVisible = (id: string, v: boolean) => {
    if (v && shown >= NAV_MAX_SHOWN) {
      setMsg({
        ok: false,
        text: `Sudah ${NAV_MAX_SHOWN} menu tampil (batas header: Beranda + ${NAV_MAX_SHOWN}). Sembunyikan salah satu menu dulu.`,
      });
      return;
    }
    setMsg(null);
    patchTop(id, { visible: v });
  };

  const addTop = () => {
    if (customCount >= NAV_MAX_CUSTOM) {
      setMsg({ ok: false, text: `Maksimal ${NAV_MAX_CUSTOM} menu custom.` });
      return;
    }
    const d = { ...newDraft(null, pages), visible: shown < NAV_MAX_SHOWN };
    setTop((ts) => [...ts, { ...d, children: [] }]);
    setOpenId(d.id);
    setMsg(
      d.visible
        ? null
        : {
            ok: false,
            text: `Menu baru ditambahkan dalam keadaan tersembunyi karena ${NAV_MAX_SHOWN} menu sudah tampil.`,
          },
    );
  };

  const addChild = (pid: string) =>
    setTop((ts) =>
      ts.map((t) =>
        t.id === pid && t.children.length < NAV_MAX_CHILDREN
          ? { ...t, children: [...t.children, newDraft(pid, pages)] }
          : t,
      ),
    );

  const removeTop = (t: NavTop) => {
    const extra =
      t.children.length > 0 ? ` beserta ${t.children.length} sub-menunya` : "";
    if (!window.confirm(`Hapus menu "${nameOf(t)}"${extra}?`)) return;
    setTop((ts) => ts.filter((x) => x.id !== t.id));
    if (openId === t.id) setOpenId(null);
  };

  const save = () =>
    start(async () => {
      setMsg(null);
      const r = await saveNavMenu(flattenNav(top));
      if (r.ok) {
        setSaved(JSON.stringify(top));
        setMsg({
          ok: true,
          text: r.web
            ? "Tersimpan. Website sudah diperbarui."
            : "Tersimpan. Website akan ikut berubah dalam sekitar 5 menit.",
        });
      } else {
        setMsg({ ok: false, text: r.error });
      }
    });

  // Nomor urut tampil (Beranda = 1); menu tersembunyi tidak bernomor
  let n = 1;
  const numbers = new Map<string, number>(
    top.map((t): [string, number] => [t.id, t.visible ? ++n : 0]),
  );

  return (
    <div className="min-w-0 flex-1 space-y-4">
      <div className={CARD}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 text-sm">
            <p>
              Header menampilkan <b>Beranda</b> + maksimal {NAV_MAX_SHOWN} menu
              lain (total {NAV_MAX_SHOWN + 1}). Tampil saat ini:{" "}
              <b>
                {shown} dari {NAV_MAX_SHOWN}
              </b>
              .
            </p>
            <p className="mt-1 text-xs text-muted">
              Menu tetap hanya bisa diurutkan dan disembunyikan. Menu custom
              bisa diubah, dihapus, dan diberi sub-menu. Tombol
              &quot;Daftar&quot; di kanan header tidak diatur di sini.
            </p>
          </div>
          <button
            type="button"
            onClick={save}
            disabled={pending || !dirty}
            className={BTN_PRIMARY}
          >
            {pending ? "Menyimpan…" : "Simpan menu"}
          </button>
        </div>

        <ul
          aria-label="Pratinjau susunan header"
          className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-3"
        >
          <li className="rounded-full bg-soft px-3 py-1.5 text-xs font-semibold text-deep">
            Beranda
          </li>
          {top
            .filter((t) => t.visible)
            .map((t) => (
              <li
                key={t.id}
                className="rounded-full bg-soft px-3 py-1.5 text-xs font-semibold text-deep"
              >
                {nameOf(t)}
                {t.children.length > 0 || t.fixedKey === "academics"
                  ? " ▾"
                  : ""}
              </li>
            ))}
        </ul>

        <p
          role="status"
          aria-live="polite"
          className={`mt-3 min-h-5 text-sm ${msg ? (msg.ok ? "text-green-700" : "text-red-700") : "text-amber-800"}`}
        >
          {msg?.text ?? (dirty ? "Ada perubahan yang belum disimpan." : "")}
        </p>
      </div>

      <ol className={`${CARD} divide-y divide-line py-1`}>
        <li className="flex items-center gap-3 py-3 text-sm">
          <span className="w-6 text-center text-muted">1</span>
          <div className="min-w-0 flex-1">
            <span className="font-semibold">Beranda</span>
            <span className="block text-xs text-muted">
              Selalu menjadi menu pertama dan tidak bisa diubah.
            </span>
          </div>
          <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">
            Tetap
          </span>
        </li>

        {top.map((t, i) => {
          const fixed = t.kind === "fixed";
          const open = openId === t.id;
          const note = fixed
            ? (FIXED_MENU.find((f) => f.key === t.fixedKey)?.note ?? "")
            : destText(t, pages) +
              (t.children.length > 0 ? ` · ${t.children.length} sub-menu` : "");
          return (
            <li key={t.id} className="py-3 text-sm">
              <div className="flex flex-wrap items-center gap-3">
                <span className="w-6 text-center text-muted">
                  {numbers.get(t.id) || "–"}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">
                    {nameOf(t)}
                  </span>
                  {note && (
                    <span className="block truncate text-xs text-muted">
                      {note}
                    </span>
                  )}
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${fixed ? "bg-slate-200 text-slate-700" : "bg-soft text-primary"}`}
                >
                  {fixed ? "Menu tetap" : "Custom"}
                </span>
                <label className="flex items-center gap-1.5 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={t.visible}
                    onChange={(e) => setVisible(t.id, e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  Tampil
                </label>
                <button
                  type="button"
                  disabled={i === 0}
                  className={`${BTN_OUTLINE} !h-9 !px-2.5`}
                  onClick={() => setTop((ts) => move(ts, i, -1))}
                  aria-label={`Naikkan ${nameOf(t)}`}
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={i === top.length - 1}
                  className={`${BTN_OUTLINE} !h-9 !px-2.5`}
                  onClick={() => setTop((ts) => move(ts, i, 1))}
                  aria-label={`Turunkan ${nameOf(t)}`}
                >
                  ↓
                </button>
                {!fixed && (
                  <>
                    <button
                      type="button"
                      className={`${BTN_OUTLINE} !h-9 !px-3`}
                      aria-expanded={open}
                      onClick={() => setOpenId(open ? null : t.id)}
                    >
                      {open ? "Tutup" : "Ubah"}
                    </button>
                    <button
                      type="button"
                      className="text-xs font-semibold text-red-700 underline"
                      onClick={() => removeTop(t)}
                      aria-label={`Hapus menu ${nameOf(t)}`}
                    >
                      Hapus
                    </button>
                  </>
                )}
              </div>

              {!fixed && open && (
                <div className="mt-4 space-y-4 rounded-xl border border-line p-4">
                  <MenuFields
                    d={t}
                    pages={pages}
                    allowNone
                    onChange={(patch) => patchTop(t.id, patch)}
                  />

                  <div className="rounded-xl bg-soft/60 p-3">
                    <p className="text-sm font-semibold">
                      Sub-menu{" "}
                      <span className="font-normal text-muted">
                        ({t.children.length}/{NAV_MAX_CHILDREN})
                      </span>
                    </p>
                    {t.children.length === 0 && (
                      <p className="mt-1 text-xs text-muted">
                        Belum ada sub-menu. Menu ini langsung menuju tujuannya.
                      </p>
                    )}
                    <ol className="mt-2 space-y-3">
                      {t.children.map((c, ci) => (
                        <li
                          key={c.id}
                          className="rounded-xl border border-line bg-white p-3"
                        >
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-muted">
                              Sub-menu {ci + 1}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={ci === 0}
                                className={`${BTN_OUTLINE} !h-8 !px-2.5`}
                                onClick={() =>
                                  setTop((ts) =>
                                    ts.map((x) =>
                                      x.id === t.id
                                        ? {
                                            ...x,
                                            children: move(x.children, ci, -1),
                                          }
                                        : x,
                                    ),
                                  )
                                }
                                aria-label={`Naikkan sub-menu ${nameOf(c)}`}
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                disabled={ci === t.children.length - 1}
                                className={`${BTN_OUTLINE} !h-8 !px-2.5`}
                                onClick={() =>
                                  setTop((ts) =>
                                    ts.map((x) =>
                                      x.id === t.id
                                        ? {
                                            ...x,
                                            children: move(x.children, ci, 1),
                                          }
                                        : x,
                                    ),
                                  )
                                }
                                aria-label={`Turunkan sub-menu ${nameOf(c)}`}
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                className="text-xs font-semibold text-red-700 underline"
                                onClick={() =>
                                  setTop((ts) =>
                                    ts.map((x) =>
                                      x.id === t.id
                                        ? {
                                            ...x,
                                            children: x.children.filter(
                                              (y) => y.id !== c.id,
                                            ),
                                          }
                                        : x,
                                    ),
                                  )
                                }
                                aria-label={`Hapus sub-menu ${nameOf(c)}`}
                              >
                                Hapus
                              </button>
                            </div>
                          </div>
                          <MenuFields
                            d={c}
                            pages={pages}
                            allowNone={false}
                            onChange={(patch) => patchChild(t.id, c.id, patch)}
                          />
                        </li>
                      ))}
                    </ol>
                    <button
                      type="button"
                      disabled={t.children.length >= NAV_MAX_CHILDREN}
                      className={`${BTN_OUTLINE} mt-3 !h-9`}
                      onClick={() => addChild(t.id)}
                    >
                      + Tambah sub-menu
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        onClick={addTop}
        disabled={customCount >= NAV_MAX_CUSTOM}
        className={BTN_OUTLINE}
      >
        + Tambah menu custom
      </button>
    </div>
  );
}
