import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import {
  themeVars,
  youtubeId,
  type Align,
  type Block,
  type ButtonStyle,
  type PageData,
  type Space,
  type Tone,
} from "@erenos/shared";
import { Icon, isIconName } from "@/components/ui/Icon";
import { FONT_CLASS, FONT_VARS } from "./fonts";

/**
 * Menampilkan Halaman Khusus dari data blok. Dipakai halaman publik (server) dan pratinjau CMS (klien),
 * jadi tidak boleh memakai hook atau sanitize-html: HTML teks WAJIB sudah disaring sebelum sampai di sini.
 */

const imgUrl = (path: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${path}`;

const TA: Record<Align, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};
const JUSTIFY: Record<Align, string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};
const MXA: Record<Align, string> = {
  left: "",
  center: "mx-auto",
  right: "ml-auto",
};
const PAD: Record<Space, string> = { s: "py-8", m: "py-14", l: "py-20" };
const HEIGHT: Record<Space, string> = {
  s: "min-h-[260px]",
  m: "min-h-[400px]",
  l: "min-h-[540px]",
};
const TONE: Record<Tone, string> = {
  plain: "",
  soft: "bg-[var(--cp-tint)]",
  base: "bg-[var(--cp-base)] text-[var(--cp-on)]",
};
const ON_BASE = {
  "--muted": "var(--cp-on)",
  "--deep": "var(--cp-on)",
  "--primary": "var(--cp-on)",
} as CSSProperties;
const HEAD: CSSProperties = { fontFamily: "var(--cp-head)" };
const isExternal = (url: string, newTab?: boolean) =>
  !!newTab || /^https?:\/\//i.test(url);

function Wrap({
  tone = "plain",
  space = "m",
  children,
}: {
  tone?: Tone;
  space?: Space;
  children: ReactNode;
}) {
  return (
    <section className={`${TONE[tone]} ${PAD[space]}`}>
      <div className="mx-auto max-w-[1100px] px-5 sm:px-8">{children}</div>
    </section>
  );
}

const BTN: Record<ButtonStyle, string> = {
  gold: "bg-accent text-deep hover:brightness-95",
  base: "bg-[var(--cp-base)] text-[var(--cp-on)] hover:brightness-110",
  outline:
    "border-2 border-[var(--cp-base)] text-[var(--cp-dark)] hover:bg-[var(--cp-tint)]",
};

function Btn({
  label,
  url,
  style,
  newTab,
  className = "",
}: {
  label: string;
  url: string;
  style: ButtonStyle;
  newTab?: boolean;
  className?: string;
}) {
  if (!label || !url) return null;
  return (
    <a
      href={url}
      {...(isExternal(url, newTab)
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
      className={`inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-bold transition ${BTN[style]} ${className}`}
    >
      {label}
    </a>
  );
}

const CARD_COLS = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
} as const;
const IMG_COLS = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-4",
} as const;
const FLOAT_POS = {
  "bottom-left": "bottom-5 left-5",
  "bottom-center": "bottom-5 left-1/2 -translate-x-1/2",
  "bottom-right": "bottom-24 right-5", // di atas tombol WhatsApp
} as const;

function BlockView({ block: b, first }: { block: Block; first: boolean }) {
  switch (b.type) {
    case "banner": {
      const TitleTag = first ? "h1" : "h2";
      return (
        <section
          className={`relative isolate flex items-center overflow-hidden ${HEIGHT[b.height]}`}
          style={{
            background: b.image
              ? "#14295a"
              : "linear-gradient(135deg, var(--cp-dark), var(--cp-base))",
            color: b.image ? "#fff" : "var(--cp-on)",
          }}
        >
          {b.image && (
            <Image
              src={imgUrl(b.image)}
              alt={b.imageAlt}
              fill
              sizes="100vw"
              priority={first}
              className="-z-10 object-cover"
            />
          )}
          {b.image && b.overlay && (
            <div aria-hidden className="absolute inset-0 -z-10 bg-black/45" />
          )}
          <div
            className={`mx-auto w-full max-w-[1100px] px-5 py-12 sm:px-8 ${TA[b.align]}`}
          >
            <div className={`max-w-2xl ${MXA[b.align]}`}>
              {b.title && (
                <TitleTag
                  style={HEAD}
                  className="text-[clamp(2rem,5vw,3.25rem)] font-bold leading-tight"
                >
                  {b.title}
                </TitleTag>
              )}
              {b.text && (
                <p className="mt-4 text-lg leading-relaxed opacity-90">
                  {b.text}
                </p>
              )}
              {b.buttonLabel && b.buttonUrl && (
                <div className={`mt-7 flex ${JUSTIFY[b.align]}`}>
                  <Btn
                    label={b.buttonLabel}
                    url={b.buttonUrl}
                    style={b.buttonStyle}
                  />
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }
    case "heading": {
      const Tag = b.level === 3 ? "h3" : "h2";
      return (
        <Wrap tone={b.tone} space={b.space}>
          <Tag
            style={HEAD}
            className={`font-bold leading-tight ${TA[b.align]} ${b.level === 3 ? "text-[clamp(1.375rem,3vw,1.75rem)]" : "text-[clamp(1.75rem,4vw,2.5rem)]"} ${b.tone === "base" ? "" : "text-[var(--cp-dark)]"}`}
          >
            {b.text}
          </Tag>
        </Wrap>
      );
    }
    case "text":
      return (
        <Wrap tone={b.tone} space={b.space}>
          <div
            className={`${b.width === "narrow" ? "max-w-3xl" : ""} ${MXA[b.align]} ${TA[b.align]}`}
          >
            <div
              className="prose-erenos"
              style={b.tone === "base" ? ON_BASE : undefined}
              dangerouslySetInnerHTML={{ __html: b.html }}
            />
          </div>
        </Wrap>
      );
    case "images": {
      const items = b.items.filter((i) => i.src);
      if (items.length === 0) return null;
      const one = items.length === 1;
      return (
        <Wrap space={b.space}>
          {one ? (
            <figure className="relative mx-auto aspect-[16/9] max-w-4xl overflow-hidden rounded-2xl bg-[var(--cp-tint)]">
              <Image
                src={imgUrl(items[0]!.src)}
                alt={items[0]!.alt}
                fill
                sizes="(min-width:1024px) 900px, 100vw"
                className="object-cover"
              />
            </figure>
          ) : b.layout === "scroll" ? (
            <ul
              tabIndex={0}
              aria-label="Galeri gambar (geser ke samping)"
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3"
            >
              {items.map((i, n) => (
                <li
                  key={n}
                  className="relative aspect-[4/3] min-w-[78%] snap-start overflow-hidden rounded-2xl bg-[var(--cp-tint)] sm:min-w-[46%] lg:min-w-[31%]"
                >
                  <Image
                    src={imgUrl(i.src)}
                    alt={i.alt}
                    fill
                    sizes="(min-width:1024px) 360px, 78vw"
                    className="object-cover"
                  />
                </li>
              ))}
            </ul>
          ) : (
            <ul className={`grid gap-4 ${IMG_COLS[b.columns]}`}>
              {items.map((i, n) => (
                <li
                  key={n}
                  className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--cp-tint)]"
                >
                  <Image
                    src={imgUrl(i.src)}
                    alt={i.alt}
                    fill
                    sizes="(min-width:1024px) 360px, 50vw"
                    className="object-cover"
                  />
                </li>
              ))}
            </ul>
          )}
        </Wrap>
      );
    }
    case "button":
      return (
        <Wrap space={b.space}>
          <div className={`flex ${JUSTIFY[b.align]}`}>
            <Btn
              label={b.label}
              url={b.url}
              style={b.style}
              newTab={b.newTab}
            />
          </div>
        </Wrap>
      );
    case "cards":
      return (
        <Wrap tone={b.tone} space={b.space}>
          <ul className={`grid gap-4 ${CARD_COLS[b.columns]}`}>
            {b.items.map((it, n) => {
              const inner = (
                <>
                  {isIconName(it.icon) && (
                    <div
                      className={`mb-4 inline-flex size-12 items-center justify-center rounded-full bg-[var(--cp-base)] text-[var(--cp-on)]`}
                    >
                      <Icon name={it.icon} />
                    </div>
                  )}
                  {it.title && (
                    <h3
                      style={HEAD}
                      className="mb-1.5 text-xl font-bold leading-snug text-[var(--cp-dark)]"
                    >
                      {it.title}
                    </h3>
                  )}
                  {it.text && (
                    <p className="leading-relaxed text-muted">{it.text}</p>
                  )}
                </>
              );
              const cls = `block h-full rounded-2xl p-6 ${TA[b.align]} ${b.tone === "plain" ? "bg-[var(--cp-tint)]" : "bg-white text-ink shadow-[0_6px_24px_rgba(20,41,90,0.12)]"}`;
              return (
                <li key={n}>
                  {it.url ? (
                    <a
                      href={it.url}
                      {...(isExternal(it.url)
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className={`${cls} transition hover:-translate-y-1`}
                    >
                      {inner}
                    </a>
                  ) : (
                    <div className={cls}>{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </Wrap>
      );
    case "divider":
      return (
        <div className={PAD[b.space]}>
          {b.style === "line" && (
            <hr className="mx-auto max-w-[1100px] border-0 border-t border-line" />
          )}
        </div>
      );
    case "youtube": {
      const id = youtubeId(b.url);
      if (!id) return null;
      return (
        <Wrap space={b.space}>
          <div
            className={`${b.width === "narrow" ? "max-w-3xl" : ""} ${MXA[b.align]}`}
          >
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
                title={b.title || "Video YouTube"}
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="absolute inset-0 size-full border-0"
              />
            </div>
          </div>
        </Wrap>
      );
    }
    case "floating":
      if (!b.label || !b.url) return null;
      return (
        <a
          href={b.url}
          {...(isExternal(b.url, b.newTab)
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          className={`fixed z-40 inline-flex items-center justify-center rounded-full px-6 py-3.5 text-sm font-bold shadow-[0_10px_24px_rgba(20,41,90,0.3)] transition hover:-translate-y-0.5 ${BTN[b.style]} ${b.style === "outline" ? "bg-white" : ""} ${FLOAT_POS[b.position]}`}
        >
          {b.label}
        </a>
      );
  }
}

export function PageRenderer({ page }: { page: PageData }) {
  const v = themeVars(page.theme.color);
  const f = FONT_VARS[page.theme.font];
  const style = {
    "--cp-base": v.base,
    "--cp-dark": v.dark,
    "--cp-tint": v.tint,
    "--cp-on": v.on,
    "--cp-head": f.head,
    "--cp-body": f.body,
    "--deep": v.dark,
    "--primary": v.base,
    "--font-serif": f.head,
    fontFamily: "var(--cp-body)",
    background: page.theme.pageBg === "tint" ? v.tint : "#fff",
  } as CSSProperties;
  const firstBanner =
    page.blocks[0]?.type === "banner" ? page.blocks[0].id : null;

  return (
    <div
      className={FONT_CLASS}
      style={style}
      data-hide-footer={page.theme.footer ? undefined : ""}
    >
      {page.blocks.map((b) => (
        <BlockView key={b.id} block={b} first={b.id === firstBanner} />
      ))}
    </div>
  );
}
