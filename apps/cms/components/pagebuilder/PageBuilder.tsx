"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  BLOCK_LABEL,
  BLOCK_TYPES,
  COLORS,
  FONTS,
  MAX_BLOCKS,
  TEMPLATES,
  newBlock,
  slugify,
  templatePage,
  type Block,
  type BlockType,
  type PageTheme,
} from "@erenos/shared";
import {
  deleteCustomPage,
  saveCustomPage,
} from "@/app/(admin)/halaman-khusus/actions";
import { BTN_OUTLINE, BTN_PRIMARY, CARD, INPUT } from "@/components/ui/form";
import { mediaPublicUrl } from "@/lib/media";
import { BlockSettings } from "./BlockSettings";

export type BuilderInitial = {
  id: string;
  title: string;
  slug: string;
  seoDescription: string;
  status: string;
  theme: PageTheme;
  blocks: Block[];
};

function summary(b: Block): string {
  switch (b.type) {
    case "banner":
      return b.title || "(tanpa judul)";
    case "heading":
      return b.text || "(kosong)";
    case "text":
      return (
        b.html
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 90) || "(kosong)"
      );
    case "images":
      return `${b.items.filter((i) => i.src).length}/${b.items.length} gambar · ${b.items.length > 1 ? (b.layout === "grid" ? `grid ${b.columns} kotak` : "geser ke samping") : "tunggal"}`;
    case "button":
      return b.label || "(tanpa teks)";
    case "cards":
      return `${b.items.length} kartu · ${b.columns} kolom`;
    case "divider":
      return b.style === "line" ? "Garis pemisah" : "Jarak kosong";
    case "youtube":
      return b.url || "(tautan belum diisi)";
    case "floating":
      return `${b.label || "(tanpa teks)"} · ${b.position}`;
  }
}

const thumb = (b: Block): string =>
  b.type === "banner"
    ? b.image
    : b.type === "images"
      ? (b.items.find((i) => i.src)?.src ?? "")
      : "";

function PaletteItem({ type, onAdd }: { type: BlockType; onAdd: () => void }) {
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: `palette:${type}`,
  });
  return (
    <button
      ref={setNodeRef}
      type="button"
      {...attributes}
      {...listeners}
      onClick={onAdd}
      className="mb-2 flex w-full touch-none items-center gap-2.5 rounded-lg border border-line bg-white px-3 py-2.5 text-left text-sm font-semibold hover:border-primary"
    >
      <span aria-hidden className="size-6 shrink-0 rounded-md bg-soft" />
      {BLOCK_LABEL[type]}
      <span aria-hidden className="ml-auto text-muted">
        ⋮⋮
      </span>
    </button>
  );
}

function EndZone() {
  const { setNodeRef, isOver } = useDroppable({ id: "end" });
  return (
    <div
      ref={setNodeRef}
      className={`mt-2 rounded-xl border-2 border-dashed p-4 text-center text-xs font-semibold ${isOver ? "border-accent bg-amber-50 text-amber-900" : "border-line text-muted"}`}
    >
      Lepas blok di sini untuk menaruhnya di bagian bawah
    </div>
  );
}

function SortableBlock({
  block,
  selected,
  index,
  total,
  onSelect,
  onMove,
  onDuplicate,
  onDelete,
}: {
  block: Block;
  selected: boolean;
  index: number;
  total: number;
  onSelect: () => void;
  onMove: (d: number) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });
  const t = thumb(block);
  const small = `${BTN_OUTLINE} !h-8 !px-2.5 !text-xs`;
  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
      }}
      className={`mb-2 rounded-xl border-2 bg-white ${selected ? "border-primary" : "border-line"}`}
    >
      <div className="flex items-center gap-2 p-2.5">
        <button
          type="button"
          aria-label="Seret untuk mengubah urutan"
          {...attributes}
          {...listeners}
          className="touch-none cursor-grab px-1.5 text-muted"
        >
          ⋮⋮
        </button>
        {t && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={mediaPublicUrl(t)}
            alt=""
            className="h-10 w-14 shrink-0 rounded object-cover"
          />
        )}
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={selected}
          className="min-w-0 flex-1 text-left"
        >
          <span className="block text-xs font-semibold text-primary">
            {BLOCK_LABEL[block.type]}
          </span>
          <span className="block truncate text-sm">{summary(block)}</span>
        </button>
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onMove(-1)}
          className={small}
          aria-label="Naikkan blok"
        >
          ↑
        </button>
        <button
          type="button"
          disabled={index === total - 1}
          onClick={() => onMove(1)}
          className={small}
          aria-label="Turunkan blok"
        >
          ↓
        </button>
        <button
          type="button"
          onClick={onDuplicate}
          className={small}
          aria-label="Gandakan blok"
        >
          Gandakan
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="px-1 text-xs font-semibold text-red-700 underline"
          aria-label="Hapus blok"
        >
          Hapus
        </button>
      </div>
    </li>
  );
}

export function PageBuilder({
  initial,
  webUrl,
}: {
  initial: BuilderInitial;
  webUrl: string;
}) {
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  // Alamat yang sudah tersimpan: dipakai tombol Salin URL dan Buka halaman
  const [savedSlug, setSavedSlug] = useState(initial.slug);
  const [copied, setCopied] = useState(false);
  const [seo, setSeo] = useState(initial.seoDescription);
  const [status, setStatus] = useState(initial.status);
  const [theme, setTheme] = useState<PageTheme>(initial.theme);
  const [blocks, setBlocks] = useState<Block[]>(initial.blocks);
  const [selected, setSelected] = useState<string | null>(
    initial.blocks[0]?.id ?? null,
  );
  const [tab, setTab] = useState<"blok" | "halaman">(
    initial.blocks.length ? "blok" : "halaman",
  );
  const [view, setView] = useState<"susunan" | "pratinjau">("susunan");
  const [device, setDevice] = useState<"desktop" | "hp">("desktop");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [tplKey, setTplKey] = useState("a");
  const [pending, start] = useTransition();

  const snapshot = useMemo(
    () => JSON.stringify({ title, slug, seo, theme, blocks }),
    [title, slug, seo, theme, blocks],
  );
  const [savedSnap, setSavedSnap] = useState(snapshot);
  const dirty = snapshot !== savedSnap;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // ------------------------------------------------------------ pratinjau (iframe ke website)
  const webOrigin = useMemo(() => {
    try {
      return webUrl ? new URL(webUrl).origin : "";
    } catch {
      return "";
    }
  }, [webUrl]);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const latest = useRef({ title, theme, blocks });
  latest.current = { title, theme, blocks };
  const post = () => {
    const w = iframeRef.current?.contentWindow;
    if (w && webOrigin)
      w.postMessage({ type: "cp-preview", page: latest.current }, webOrigin);
  };
  useEffect(() => {
    const t = setTimeout(post, 150);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, theme, blocks]);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (
        e.origin === webOrigin &&
        (e.data as { type?: string } | null)?.type === "cp-ready"
      )
        post();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webOrigin]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // ------------------------------------------------------------ operasi blok
  const sel = blocks.find((b) => b.id === selected) ?? null;
  const insert = (type: BlockType, at: number) => {
    if (blocks.length >= MAX_BLOCKS)
      return setMsg({ ok: false, text: `Maksimal ${MAX_BLOCKS} blok.` });
    const nb = newBlock(type);
    setBlocks((bs) => [...bs.slice(0, at), nb, ...bs.slice(at)]);
    setSelected(nb.id);
    setTab("blok");
  };
  const update = (id: string, patch: Record<string, unknown>) =>
    setBlocks((bs) =>
      bs.map((b) => (b.id === id ? ({ ...b, ...patch } as Block) : b)),
    );
  const move = (i: number, d: number) =>
    setBlocks((bs) =>
      i + d < 0 || i + d >= bs.length ? bs : arrayMove(bs, i, i + d),
    );
  const duplicate = (b: Block) => {
    if (blocks.length >= MAX_BLOCKS) return;
    const copy = { ...structuredClone(b), id: newBlock("divider").id } as Block;
    setBlocks((bs) => {
      const i = bs.findIndex((x) => x.id === b.id);
      return [...bs.slice(0, i + 1), copy, ...bs.slice(i + 1)];
    });
    setSelected(copy.id);
  };
  const remove = (id: string) => {
    if (!window.confirm("Hapus blok ini?")) return;
    setBlocks((bs) => bs.filter((b) => b.id !== id));
    if (selected === id) setSelected(null);
  };

  const onDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    if (!over) return;
    const aid = String(active.id);
    const oid = String(over.id);
    if (aid.startsWith("palette:")) {
      const idx = blocks.findIndex((b) => b.id === oid);
      insert(
        aid.slice(8) as BlockType,
        oid === "end" || idx < 0 ? blocks.length : idx + 1,
      );
      return;
    }
    if (aid === oid) return;
    setBlocks((bs) => {
      const from = bs.findIndex((b) => b.id === aid);
      const to =
        oid === "end" ? bs.length - 1 : bs.findIndex((b) => b.id === oid);
      return from < 0 || to < 0 ? bs : arrayMove(bs, from, to);
    });
  };

  // ------------------------------------------------------------ simpan
  const save = (next: "draft" | "published") =>
    start(async () => {
      const r = await saveCustomPage({
        id: initial.id,
        title,
        slug,
        seoDescription: seo,
        status: next,
        theme,
        blocks,
      });
      if (!r.ok) return setMsg({ ok: false, text: r.error });
      setStatus(r.status);
      setSlug(r.slug);
      setSavedSlug(r.slug);
      setSavedSnap(JSON.stringify({ title, slug: r.slug, seo, theme, blocks }));
      setMsg({
        ok: true,
        text:
          next === "published"
            ? "Tersimpan dan diterbitkan. Halaman sudah bisa dibuka di website."
            : "Draf tersimpan.",
      });
    });

  const published = status === "published";
  // Tautan memakai alamat yang sudah tersimpan, bukan isian yang belum disimpan
  const publicPath = `/id/halaman/${savedSlug}`;
  const publicUrl = published && webUrl ? `${webUrl}${publicPath}` : "";
  const copyUrl = async () => {
    const text = `${webUrl}${publicPath}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setMsg({
        ok: false,
        text: `Gagal menyalin otomatis. Salin manual: ${text}`,
      });
    }
  };
  // Alamat ikut judul selama masih draf dan belum diubah manual; setelah terbit tidak ikut berubah
  const onTitleChange = (v: string) => {
    if (status !== "published" && slug === slugify(title, 60))
      setSlug(slugify(v, 60));
    setTitle(v);
  };
  const activeBlock =
    activeId && !activeId.startsWith("palette:")
      ? blocks.find((b) => b.id === activeId)
      : null;
  const seg = (on: boolean) =>
    `rounded-lg border px-3 py-1.5 text-xs font-semibold ${on ? "border-primary bg-soft text-primary" : "border-line bg-white text-ink"}`;

  return (
    <div>
      {/* Bilah atas */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">
            <Link href="/halaman-khusus" className="underline">
              ← Semua Halaman Khusus
            </Link>
          </p>
          <div className="flex items-center gap-2">
            <h1 className="min-w-0 truncate font-serif text-2xl font-semibold text-deep">
              {title || "(tanpa judul)"}
            </h1>
            {published && (
              <button
                type="button"
                onClick={copyUrl}
                title="Salin URL"
                aria-label={copied ? "URL tersalin" : "Salin URL"}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-muted hover:border-primary hover:text-primary"
              >
                {copied ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-4 text-green-700"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="9" y="9" width="11" height="11" rx="2" />
                    <path d="M5 15V6a2 2 0 0 1 2-2h9" />
                  </svg>
                )}
              </button>
            )}
          </div>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${published ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900"}`}
        >
          {published ? "Terbit" : "Draf"}
        </span>
        {publicUrl && (
          <a
            href={publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold underline"
          >
            Buka halaman
          </a>
        )}
        {dirty && (
          <span className="text-xs font-semibold text-amber-900">
            Perubahan belum disimpan
          </span>
        )}
        <div className="flex gap-1.5" role="group" aria-label="Tampilan">
          <button
            type="button"
            aria-pressed={view === "susunan"}
            className={seg(view === "susunan")}
            onClick={() => setView("susunan")}
          >
            Susunan
          </button>
          <button
            type="button"
            aria-pressed={view === "pratinjau"}
            className={seg(view === "pratinjau")}
            onClick={() => setView("pratinjau")}
          >
            Pratinjau
          </button>
        </div>
        {published ? (
          <>
            <button
              type="button"
              disabled={pending}
              className={BTN_OUTLINE}
              onClick={() => save("draft")}
            >
              Jadikan draf
            </button>
            <button
              type="button"
              disabled={pending}
              className={BTN_PRIMARY}
              onClick={() => save("published")}
            >
              {pending ? "Menyimpan…" : "Simpan perubahan"}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={pending}
              className={BTN_OUTLINE}
              onClick={() => save("draft")}
            >
              {pending ? "Menyimpan…" : "Simpan draf"}
            </button>
            <button
              type="button"
              disabled={pending}
              className={BTN_PRIMARY}
              onClick={() => save("published")}
            >
              Terbitkan
            </button>
          </>
        )}
      </div>
      <p
        role="status"
        aria-live="polite"
        className={`mb-3 min-h-5 text-sm ${msg?.ok ? "text-green-700" : "text-red-700"}`}
      >
        {msg?.text}
      </p>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className="grid items-start gap-4 lg:grid-cols-[220px_minmax(0,1fr)_320px]">
          {/* Palet blok */}
          <aside className={CARD} aria-label="Daftar blok">
            <p className="mb-3 text-sm font-semibold">Blok</p>
            {BLOCK_TYPES.map((t) => (
              <PaletteItem
                key={t}
                type={t}
                onAdd={() => insert(t, blocks.length)}
              />
            ))}
            <p className="mt-3 text-sm text-red-500">
              Seret blok ke susunan, atau klik untuk menambahkan di bagian
              bawah.
            </p>
          </aside>

          {/* Susunan / pratinjau */}
          <section className="min-w-0">
            <div hidden={view !== "susunan"}>
              {blocks.length === 0 && (
                <div className={`${CARD} mb-2 text-sm text-muted`}>
                  Halaman masih kosong. Tambahkan blok dari daftar di kiri.
                </div>
              )}
              <SortableContext
                items={blocks.map((b) => b.id)}
                strategy={verticalListSortingStrategy}
              >
                <ul>
                  {blocks.map((b, i) => (
                    <SortableBlock
                      key={b.id}
                      block={b}
                      index={i}
                      total={blocks.length}
                      selected={b.id === selected}
                      onSelect={() => {
                        setSelected(b.id);
                        setTab("blok");
                      }}
                      onMove={(d) => move(i, d)}
                      onDuplicate={() => duplicate(b)}
                      onDelete={() => remove(b.id)}
                    />
                  ))}
                </ul>
              </SortableContext>
              <EndZone />
            </div>

            <div hidden={view !== "pratinjau"} className={CARD}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">
                  Pratinjau (tampilan asli website)
                </p>
                <div
                  className="flex gap-1.5"
                  role="group"
                  aria-label="Lebar pratinjau"
                >
                  <button
                    type="button"
                    aria-pressed={device === "desktop"}
                    className={seg(device === "desktop")}
                    onClick={() => setDevice("desktop")}
                  >
                    Desktop
                  </button>
                  <button
                    type="button"
                    aria-pressed={device === "hp"}
                    className={seg(device === "hp")}
                    onClick={() => setDevice("hp")}
                  >
                    HP
                  </button>
                </div>
              </div>
              {webOrigin ? (
                <iframe
                  ref={iframeRef}
                  title="Pratinjau Halaman Khusus"
                  src={`${webUrl}/id/halaman/preview`}
                  onLoad={post}
                  className="mx-auto block h-[760px] w-full rounded-xl border border-line bg-white"
                  style={{ maxWidth: device === "hp" ? 390 : "100%" }}
                />
              ) : (
                <p className="text-sm text-red-700">
                  Pratinjau butuh WEB_URL di environment CMS (mis.
                  http://localhost:3000).
                </p>
              )}
              <p className="mt-2 text-xs text-muted">
                Pratinjau memperbarui diri saat Anda mengedit, tanpa perlu
                menyimpan.
              </p>
            </div>
          </section>

          {/* Pengaturan */}
          <aside className={CARD} aria-label="Pengaturan">
            <div
              className="mb-4 flex gap-1.5"
              role="group"
              aria-label="Jenis pengaturan"
            >
              <button
                type="button"
                aria-pressed={tab === "blok"}
                className={seg(tab === "blok")}
                onClick={() => setTab("blok")}
              >
                Blok
              </button>
              <button
                type="button"
                aria-pressed={tab === "halaman"}
                className={seg(tab === "halaman")}
                onClick={() => setTab("halaman")}
              >
                Halaman
              </button>
            </div>

            {tab === "blok" ? (
              sel ? (
                <BlockSettings
                  key={sel.id}
                  block={sel}
                  onChange={(patch) => update(sel.id, patch)}
                />
              ) : (
                <p className="text-sm text-muted">
                  Pilih satu blok di susunan untuk mengubah isinya.
                </p>
              )
            ) : (
              <div className="space-y-5">
                <div>
                  <label htmlFor="pg-title" className="text-sm font-medium">
                    Judul halaman
                  </label>
                  <input
                    id="pg-title"
                    value={title}
                    maxLength={150}
                    onChange={(e) => onTitleChange(e.target.value)}
                    className={`${INPUT} mt-1`}
                  />
                </div>
                <div>
                  <label htmlFor="pg-slug" className="text-sm font-medium">
                    Alamat halaman
                  </label>
                  <div className="mt-1 flex items-center gap-1 text-sm text-muted">
                    <span>/halaman/</span>
                    <input
                      id="pg-slug"
                      value={slug}
                      maxLength={80}
                      onChange={(e) => setSlug(e.target.value.toLowerCase())}
                      className={INPUT}
                    />
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    Ikut judul secara otomatis selama masih draf. Setelah
                    diterbitkan, alamat tidak berubah saat judul diubah agar
                    tautan yang sudah dibagikan tetap berfungsi.
                  </p>
                </div>
                <div>
                  <label htmlFor="pg-seo" className="text-sm font-medium">
                    Deskripsi SEO
                  </label>
                  <textarea
                    id="pg-seo"
                    rows={3}
                    value={seo}
                    maxLength={160}
                    onChange={(e) => setSeo(e.target.value)}
                    className={`${INPUT} mt-1 h-auto py-2`}
                  />
                  <p className="mt-1 text-xs text-muted">{seo.length}/160</p>
                </div>

                <div>
                  <p className="mb-1.5 text-sm font-medium">Font</p>
                  <div className="flex flex-wrap gap-1.5">
                    {FONTS.map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        aria-pressed={theme.font === f.key}
                        className={seg(theme.font === f.key)}
                        onClick={() => setTheme({ ...theme, font: f.key })}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-sm font-medium">Warna dasar</p>
                  <div className="grid grid-cols-6 gap-2">
                    {COLORS.map((c) => (
                      <button
                        key={c.key}
                        type="button"
                        title={c.label}
                        aria-label={c.label}
                        aria-pressed={theme.color === c.key}
                        onClick={() => setTheme({ ...theme, color: c.key })}
                        className={`size-9 rounded-full border-2 border-white ${theme.color === c.key ? "ring-2 ring-primary" : "ring-1 ring-line"}`}
                        style={{ background: c.hex }}
                      />
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-muted">
                    {COLORS.find((c) => c.key === theme.color)?.label}
                  </p>
                </div>

                <div>
                  <p className="mb-1.5 text-sm font-medium">Latar halaman</p>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      aria-pressed={theme.pageBg === "white"}
                      className={seg(theme.pageBg === "white")}
                      onClick={() => setTheme({ ...theme, pageBg: "white" })}
                    >
                      Putih
                    </button>
                    <button
                      type="button"
                      aria-pressed={theme.pageBg === "tint"}
                      className={seg(theme.pageBg === "tint")}
                      onClick={() => setTheme({ ...theme, pageBg: "tint" })}
                    >
                      Lembut
                    </button>
                  </div>
                </div>

                <label className="flex items-start gap-3 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={theme.footer}
                    onChange={(e) =>
                      setTheme({ ...theme, footer: e.target.checked })
                    }
                    className="mt-0.5 h-5 w-5 accent-primary"
                  />
                  <span>
                    Gunakan footer website
                    <span className="block text-xs font-normal text-muted">
                      Footer sama seperti halaman lain dan tidak bisa diedit di
                      sini.
                    </span>
                  </span>
                </label>

                <div className="border-t border-line pt-4">
                  <p className="mb-1.5 text-sm font-medium">
                    Terapkan template
                  </p>
                  <div className="flex gap-2">
                    <select
                      value={tplKey}
                      onChange={(e) => setTplKey(e.target.value)}
                      className={INPUT}
                      aria-label="Template"
                    >
                      {TEMPLATES.map((t) => (
                        <option key={t.key} value={t.key}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className={BTN_OUTLINE}
                      onClick={() => {
                        if (
                          !window.confirm(
                            "Mengganti seluruh blok dan tema dengan template ini? Isi saat ini akan hilang (kecuali Anda belum menyimpan dan memuat ulang).",
                          )
                        )
                          return;
                        const t = templatePage(tplKey);
                        setBlocks(t.blocks);
                        setTheme(t.theme);
                        setSelected(t.blocks[0]?.id ?? null);
                      }}
                    >
                      Terapkan
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="text-sm font-semibold text-red-700 underline"
                  onClick={() => {
                    if (
                      !window.confirm(
                        "Hapus Halaman Khusus ini secara permanen? Alamatnya tidak lagi bisa dibuka.",
                      )
                    )
                      return;
                    start(async () => {
                      const r = await deleteCustomPage(initial.id);
                      if (r?.error) setMsg({ ok: false, text: r.error });
                    });
                  }}
                >
                  Hapus halaman
                </button>
              </div>
            )}
          </aside>
        </div>

        <DragOverlay>
          {activeId?.startsWith("palette:") ? (
            <div className="rounded-lg border-2 border-primary bg-white px-4 py-2.5 text-sm font-semibold shadow-lg">
              {BLOCK_LABEL[activeId.slice(8) as BlockType]}
            </div>
          ) : activeBlock ? (
            <div className="rounded-xl border-2 border-primary bg-white px-4 py-3 text-sm shadow-lg">
              <span className="block text-xs font-semibold text-primary">
                {BLOCK_LABEL[activeBlock.type]}
              </span>
              {summary(activeBlock)}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <p className="mt-4 text-xs text-muted">
        <Link href="/media" className="underline">
          Unggah gambar di Media
        </Link>{" "}
        terlebih dulu, lalu pilih dari editor ini.
      </p>
    </div>
  );
}
