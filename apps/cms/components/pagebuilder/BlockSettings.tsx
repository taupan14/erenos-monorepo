"use client";

import type { ReactNode } from "react";
import { BLOCK_LABEL, ICON_NAMES, youtubeId, type Block } from "@erenos/shared";
import { RichEditor } from "@/components/editor/RichEditor";
import { BTN_OUTLINE, INPUT } from "@/components/ui/form";
import { MediaField } from "./MediaField";

type Patch = Record<string, unknown>;
type Opt<T> = { value: T; label: string };

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="mb-1 text-sm font-medium">{label}</p>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function Txt({
  label,
  value,
  onChange,
  max,
  area,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  max: number;
  area?: boolean;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      {area ? (
        <textarea
          value={value}
          maxLength={max}
          rows={3}
          onChange={(e) => onChange(e.target.value)}
          className={`${INPUT} h-auto py-2`}
        />
      ) : (
        <input
          value={value}
          maxLength={max}
          onChange={(e) => onChange(e.target.value)}
          className={INPUT}
        />
      )}
    </Field>
  );
}

function Seg<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Opt<T>[];
  onChange: (v: T) => void;
}) {
  return (
    <Field label={label}>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${o.value === value ? "border-primary bg-soft text-primary" : "border-line bg-white text-ink"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </Field>
  );
}

function Sel<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Opt<T>[];
  onChange: (v: T) => void;
}) {
  return (
    <Field label={label}>
      <select
        value={String(value)}
        onChange={(e) => {
          const o = options.find((x) => String(x.value) === e.target.value);
          if (o) onChange(o.value);
        }}
        className={INPUT}
      >
        {options.map((o) => (
          <option key={String(o.value)} value={String(o.value)}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

function Chk({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-3 text-sm font-medium">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 accent-primary"
      />
      {label}
    </label>
  );
}

const ALIGN: Opt<"left" | "center" | "right">[] = [
  { value: "left", label: "Kiri" },
  { value: "center", label: "Tengah" },
  { value: "right", label: "Kanan" },
];
const SPACE: Opt<"s" | "m" | "l">[] = [
  { value: "s", label: "Kecil" },
  { value: "m", label: "Sedang" },
  { value: "l", label: "Besar" },
];
const TONE: Opt<"plain" | "soft" | "base">[] = [
  { value: "plain", label: "Polos" },
  { value: "soft", label: "Lembut" },
  { value: "base", label: "Warna dasar" },
];
const BTN: Opt<"gold" | "base" | "outline">[] = [
  { value: "gold", label: "Emas" },
  { value: "base", label: "Warna dasar" },
  { value: "outline", label: "Garis" },
];
const COUNT = (n: number): Opt<number>[] =>
  Array.from({ length: n }, (_, i) => ({ value: i + 1, label: String(i + 1) }));
const POSITIONS: Opt<"bottom-left" | "bottom-center" | "bottom-right">[] = [
  { value: "bottom-left", label: "Kiri bawah" },
  { value: "bottom-center", label: "Tengah bawah" },
  { value: "bottom-right", label: "Kanan bawah (di atas WhatsApp)" },
];

export function BlockSettings({
  block: b,
  onChange,
}: {
  block: Block;
  onChange: (patch: Patch) => void;
}) {
  const head = (
    <p className="text-sm font-semibold text-primary">
      {BLOCK_LABEL[b.type]} terpilih
    </p>
  );

  switch (b.type) {
    case "banner":
      return (
        <div className="space-y-4">
          {head}
          <Txt
            label="Judul"
            value={b.title}
            max={200}
            onChange={(v) => onChange({ title: v })}
          />
          <Txt
            label="Teks"
            value={b.text}
            max={600}
            area
            onChange={(v) => onChange({ text: v })}
          />
          <Field
            label="Gambar latar"
            hint="Kosong = latar warna dasar halaman."
          >
            <MediaField
              path={b.image}
              onPick={(m) =>
                onChange({ image: m.path, imageAlt: m.alt_text ?? "" })
              }
              onClear={() => onChange({ image: "" })}
            />
          </Field>
          {b.image && (
            <>
              <Txt
                label="Teks alternatif gambar"
                value={b.imageAlt}
                max={200}
                onChange={(v) => onChange({ imageAlt: v })}
              />
              <Chk
                label="Lapisan gelap di atas gambar"
                checked={b.overlay}
                onChange={(v) => onChange({ overlay: v })}
              />
            </>
          )}
          <Txt
            label="Teks tombol"
            value={b.buttonLabel}
            max={60}
            onChange={(v) => onChange({ buttonLabel: v })}
          />
          <Txt
            label="Tautan tombol (URL)"
            value={b.buttonUrl}
            max={500}
            hint="https://…, /admisi, mailto:…, atau tel:…"
            onChange={(v) => onChange({ buttonUrl: v })}
          />
          <Seg
            label="Gaya tombol"
            value={b.buttonStyle}
            options={BTN}
            onChange={(v) => onChange({ buttonStyle: v })}
          />
          <Seg
            label="Posisi teks"
            value={b.align}
            options={ALIGN}
            onChange={(v) => onChange({ align: v })}
          />
          <Seg
            label="Tinggi banner"
            value={b.height}
            options={SPACE}
            onChange={(v) => onChange({ height: v })}
          />
        </div>
      );
    case "heading":
      return (
        <div className="space-y-4">
          {head}
          <Txt
            label="Teks judul"
            value={b.text}
            max={200}
            onChange={(v) => onChange({ text: v })}
          />
          <Seg
            label="Ukuran"
            value={b.level}
            options={[
              { value: 2, label: "Besar" },
              { value: 3, label: "Sedang" },
            ]}
            onChange={(v) => onChange({ level: v })}
          />
          <Seg
            label="Posisi teks"
            value={b.align}
            options={ALIGN}
            onChange={(v) => onChange({ align: v })}
          />
          <Seg
            label="Latar"
            value={b.tone}
            options={TONE}
            onChange={(v) => onChange({ tone: v })}
          />
          <Seg
            label="Jarak atas-bawah"
            value={b.space}
            options={SPACE}
            onChange={(v) => onChange({ space: v })}
          />
        </div>
      );
    case "text":
      return (
        <div className="space-y-4">
          {head}
          <Field
            label="Isi teks"
            hint="Mendukung judul, daftar, kutipan, tautan, dan gambar."
          >
            <RichEditor
              key={b.id}
              name={`txt-${b.id}`}
              initialHtml={b.html}
              onChange={(h) => onChange({ html: h })}
            />
          </Field>
          <Seg
            label="Posisi teks"
            value={b.align}
            options={ALIGN}
            onChange={(v) => onChange({ align: v })}
          />
          <Seg
            label="Lebar"
            value={b.width}
            options={[
              { value: "narrow", label: "Sempit" },
              { value: "wide", label: "Lebar" },
            ]}
            onChange={(v) => onChange({ width: v })}
          />
          <Seg
            label="Latar"
            value={b.tone}
            options={TONE}
            onChange={(v) => onChange({ tone: v })}
          />
          <Seg
            label="Jarak atas-bawah"
            value={b.space}
            options={SPACE}
            onChange={(v) => onChange({ space: v })}
          />
        </div>
      );
    case "images": {
      const setCount = (n: number) => {
        const items = b.items.slice(0, n);
        while (items.length < n) items.push({ src: "", alt: "" });
        onChange({ items });
      };
      const setItem = (
        i: number,
        patch: Partial<{ src: string; alt: string }>,
      ) =>
        onChange({
          items: b.items.map((it, n) => (n === i ? { ...it, ...patch } : it)),
        });
      return (
        <div className="space-y-4">
          {head}
          <Sel
            label="Jumlah gambar"
            value={b.items.length}
            options={COUNT(8)}
            onChange={setCount}
          />
          {b.items.length > 1 && (
            <>
              <Seg
                label="Tampilan"
                value={b.layout}
                options={[
                  { value: "grid", label: "Grid" },
                  { value: "scroll", label: "Geser ke samping" },
                ]}
                onChange={(v) => onChange({ layout: v })}
              />
              {b.layout === "grid" && (
                <Seg
                  label="Jumlah kotak per baris"
                  value={b.columns}
                  options={[
                    { value: 2, label: "2" },
                    { value: 3, label: "3" },
                    { value: 4, label: "4" },
                  ]}
                  onChange={(v) => onChange({ columns: v })}
                />
              )}
            </>
          )}
          <ol className="space-y-3">
            {b.items.map((it, i) => (
              <li key={i} className="rounded-xl border border-line p-3">
                <p className="mb-2 text-xs font-semibold text-muted">
                  Gambar {i + 1}
                </p>
                <MediaField
                  path={it.src}
                  onPick={(m) =>
                    setItem(i, {
                      src: m.path,
                      alt: it.alt || (m.alt_text ?? ""),
                    })
                  }
                  onClear={() => setItem(i, { src: "" })}
                />
                <input
                  aria-label={`Teks alternatif gambar ${i + 1}`}
                  placeholder="Teks alternatif"
                  value={it.alt}
                  maxLength={200}
                  onChange={(e) => setItem(i, { alt: e.target.value })}
                  className={`${INPUT} mt-2`}
                />
              </li>
            ))}
          </ol>
          <Seg
            label="Jarak atas-bawah"
            value={b.space}
            options={SPACE}
            onChange={(v) => onChange({ space: v })}
          />
        </div>
      );
    }
    case "button":
      return (
        <div className="space-y-4">
          {head}
          <Txt
            label="Teks tombol"
            value={b.label}
            max={60}
            onChange={(v) => onChange({ label: v })}
          />
          <Txt
            label="Tautan (URL)"
            value={b.url}
            max={500}
            hint="https://…, /admisi, mailto:…, atau tel:…"
            onChange={(v) => onChange({ url: v })}
          />
          <Seg
            label="Gaya"
            value={b.style}
            options={BTN}
            onChange={(v) => onChange({ style: v })}
          />
          <Seg
            label="Posisi"
            value={b.align}
            options={ALIGN}
            onChange={(v) => onChange({ align: v })}
          />
          <Chk
            label="Buka di tab baru"
            checked={b.newTab}
            onChange={(v) => onChange({ newTab: v })}
          />
          <Seg
            label="Jarak atas-bawah"
            value={b.space}
            options={SPACE}
            onChange={(v) => onChange({ space: v })}
          />
        </div>
      );
    case "cards": {
      const setItem = (i: number, patch: Patch) =>
        onChange({
          items: b.items.map((it, n) => (n === i ? { ...it, ...patch } : it)),
        });
      return (
        <div className="space-y-4">
          {head}
          <Seg
            label="Kolom"
            value={b.columns}
            options={[
              { value: 2, label: "2" },
              { value: 3, label: "3" },
              { value: 4, label: "4" },
            ]}
            onChange={(v) => onChange({ columns: v })}
          />
          <Seg
            label="Posisi teks"
            value={b.align}
            options={ALIGN}
            onChange={(v) => onChange({ align: v })}
          />
          <Seg
            label="Latar"
            value={b.tone}
            options={TONE}
            onChange={(v) => onChange({ tone: v })}
          />
          <ol className="space-y-3">
            {b.items.map((it, i) => (
              <li key={i} className="rounded-xl border border-line p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-semibold text-muted">
                    Kartu {i + 1}
                  </p>
                  <button
                    type="button"
                    className="text-xs font-semibold text-red-700 underline"
                    onClick={() =>
                      onChange({ items: b.items.filter((_, n) => n !== i) })
                    }
                  >
                    Hapus
                  </button>
                </div>
                <div className="space-y-2">
                  <select
                    aria-label={`Ikon kartu ${i + 1}`}
                    value={it.icon}
                    onChange={(e) => setItem(i, { icon: e.target.value })}
                    className={INPUT}
                  >
                    <option value="">(tanpa ikon)</option>
                    {ICON_NAMES.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <input
                    aria-label={`Judul kartu ${i + 1}`}
                    placeholder="Judul"
                    value={it.title}
                    maxLength={100}
                    onChange={(e) => setItem(i, { title: e.target.value })}
                    className={INPUT}
                  />
                  <textarea
                    aria-label={`Teks kartu ${i + 1}`}
                    placeholder="Teks"
                    value={it.text}
                    maxLength={400}
                    rows={2}
                    onChange={(e) => setItem(i, { text: e.target.value })}
                    className={`${INPUT} h-auto py-2`}
                  />
                  <input
                    aria-label={`Tautan kartu ${i + 1}`}
                    placeholder="Tautan (opsional)"
                    value={it.url}
                    maxLength={500}
                    onChange={(e) => setItem(i, { url: e.target.value })}
                    className={INPUT}
                  />
                </div>
              </li>
            ))}
          </ol>
          <button
            type="button"
            disabled={b.items.length >= 8}
            className={BTN_OUTLINE}
            onClick={() =>
              onChange({
                items: [...b.items, { icon: "", title: "", text: "", url: "" }],
              })
            }
          >
            + Tambah kartu ({b.items.length}/8)
          </button>
          <Seg
            label="Jarak atas-bawah"
            value={b.space}
            options={SPACE}
            onChange={(v) => onChange({ space: v })}
          />
        </div>
      );
    }
    case "divider":
      return (
        <div className="space-y-4">
          {head}
          <Seg
            label="Jenis"
            value={b.style}
            options={[
              { value: "line", label: "Garis" },
              { value: "space", label: "Jarak kosong" },
            ]}
            onChange={(v) => onChange({ style: v })}
          />
          <Seg
            label="Tinggi jarak"
            value={b.space}
            options={SPACE}
            onChange={(v) => onChange({ space: v })}
          />
        </div>
      );
    case "youtube": {
      const id = b.url ? youtubeId(b.url) : null;
      return (
        <div className="space-y-4">
          {head}
          <Txt
            label="Tautan video YouTube"
            value={b.url}
            max={300}
            hint={
              b.url
                ? id
                  ? `Video terdeteksi (${id}).`
                  : "Tautan YouTube tidak valid."
                : "Tempel tautan YouTube (watch, youtu.be, atau shorts)."
            }
            onChange={(v) => onChange({ url: v })}
          />
          <Txt
            label="Judul video (untuk aksesibilitas)"
            value={b.title}
            max={150}
            onChange={(v) => onChange({ title: v })}
          />
          <Seg
            label="Lebar"
            value={b.width}
            options={[
              { value: "narrow", label: "Sempit" },
              { value: "wide", label: "Lebar" },
            ]}
            onChange={(v) => onChange({ width: v })}
          />
          {b.width === "narrow" && (
            <Seg
              label="Posisi"
              value={b.align}
              options={ALIGN}
              onChange={(v) => onChange({ align: v })}
            />
          )}
          <Seg
            label="Jarak atas-bawah"
            value={b.space}
            options={SPACE}
            onChange={(v) => onChange({ space: v })}
          />
        </div>
      );
    }
    case "floating":
      return (
        <div className="space-y-4">
          {head}
          <p className="text-xs text-muted">
            Tombol melayang yang selalu terlihat saat halaman digulir.
          </p>
          <Txt
            label="Teks tombol"
            value={b.label}
            max={40}
            onChange={(v) => onChange({ label: v })}
          />
          <Txt
            label="Tautan (URL)"
            value={b.url}
            max={500}
            hint="https://…, /admisi, mailto:…, atau tel:…"
            onChange={(v) => onChange({ url: v })}
          />
          <Sel
            label="Posisi"
            value={b.position}
            options={POSITIONS}
            onChange={(v) => onChange({ position: v })}
          />
          <Seg
            label="Gaya"
            value={b.style}
            options={BTN}
            onChange={(v) => onChange({ style: v })}
          />
          <Chk
            label="Buka di tab baru"
            checked={b.newTab}
            onChange={(v) => onChange({ newTab: v })}
          />
        </div>
      );
  }
}
