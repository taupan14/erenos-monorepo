"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { fmt, withLocale } from "@/lib/i18n";
import type { LevelView } from "@/lib/levels";
import type { MegaCardView, NavItemView } from "@/lib/nav";
import { LOGO } from "@/lib/site";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { LanguageSwitcher } from "./LanguageSwitcher";

const TILE_STYLE = [
  "bg-[#eef3fb]",
  "bg-[#eef3fb]",
  "bg-primary text-white",
  "bg-deep text-white",
];

/** Menu yang membuka tab baru perlu rel aman. */
const tab = (newTab: boolean) =>
  newTab ? ({ target: "_blank", rel: "noopener noreferrer" } as const) : {};

/**
 * Header: navbar berbentuk pil melayang. Menu berasal dari CMS (lib/nav.ts). Saat kursor/fokus di
 * "Akademik", wadah pil memanjang menampilkan mega menu jenjang; menu custom yang punya sub-menu
 * membuka kartu dropdown di bawah item-nya.
 */
export function SiteHeader({
  logoUrl,
  schoolName,
  levels,
  items,
  megaCard,
}: {
  logoUrl: string | null;
  schoolName: string;
  levels: LevelView[];
  items: NavItemView[];
  megaCard: MegaCardView;
}) {
  const { m, href, locale } = useI18n();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // Menu yang sedang terbuka: "mega" (Akademik) atau id menu custom yang punya sub-menu
  const [open, setOpen] = useState<string | null>(null);
  const mega = open === "mega";
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const openMenu = (key: string) => {
    clearTimeout(closeTimer.current);
    setOpen(key);
  };
  const closeMenu = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(null), 120);
  };

  // Header menyembunyikan diri saat scroll ke bawah dan muncul lagi saat scroll ke atas.
  // Tetap tampil bila menu terbuka/menu seluler terbuka, fokus keyboard ada di dalamnya,
  // atau pengguna memilih prefers-reduced-motion.
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const locked = useRef(false);
  useEffect(() => {
    locked.current = open !== null || mobileOpen;
    if (locked.current) setHidden(false);
  }, [open, mobileOpen]);

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      const dy = y - lastY.current;
      if (reduce || locked.current || y < 120) {
        setHidden(false);
        lastY.current = y;
        return;
      }
      if (Math.abs(dy) > 8) {
        setHidden(dy > 0);
        lastY.current = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(closeTimer.current);
    };
  }, []);

  // Tutup menu setiap pindah halaman
  useEffect(() => {
    setMobileOpen(false);
    setOpen(null);
  }, [pathname]);

  // Hanya tujuan internal yang bisa "aktif"; URL eksternal tidak pernah cocok dengan pathname
  const isActive = (path: string | null) => {
    if (!path) return false;
    const full = withLocale(locale, path);
    return path === "/"
      ? pathname === full
      : pathname === full || pathname.startsWith(`${full}/`);
  };

  const tiles = levels.slice(0, 4);
  const hasMega = items.some((i) => i.mega);

  return (
    <header
      className={cn(
        "sticky top-3 z-30 px-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:px-5",
        hidden ? "-translate-y-[140%]" : "translate-y-0",
      )}
      onFocusCapture={() => setHidden(false)}
      onMouseLeave={closeMenu}
      onKeyDown={(e) => e.key === "Escape" && setOpen(null)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null);
      }}
    >
      <div
        className={cn(
          "mx-auto max-w-[1100px] rounded-[30px] bg-white p-2.5 transition-shadow duration-300",
          scrolled || open !== null
            ? "shadow-[0_10px_40px_rgba(20,41,90,0.22)]"
            : "shadow-[0_6px_24px_rgba(20,41,90,0.12)]",
        )}
      >
        <div className="flex items-center justify-between gap-3 px-1.5">
          <Link
            href={href("/")}
            className="flex items-center gap-3"
            aria-label={fmt(m.a11y.homeLink, { name: schoolName })}
          >
            <Image
              src={logoUrl ?? LOGO.src}
              alt=""
              width={LOGO.width}
              height={LOGO.height}
              priority
              className={cn(
                "w-auto transition-[height] duration-300",
                scrolled ? "h-8" : "h-9",
              )}
            />
            <span className="font-serif text-[16px] font-bold text-deep">
              {m.nav.title}
            </span>
          </Link>

          <nav
            aria-label={m.a11y.mainMenu}
            className="hidden items-center gap-1 lg:flex"
          >
            {items.map((item) => {
              const key = item.mega ? "mega" : item.id;
              const isOpen = open === key;
              const hasSub = !item.mega && item.children.length > 0;
              const active =
                isActive(item.href) ||
                item.children.some((c) => isActive(c.href));
              const cls = cn(
                "inline-flex items-center gap-1 rounded-full px-4 py-2.5 text-[13px] font-semibold text-deep transition-colors",
                active || isOpen ? "bg-[#e6eaf2]" : "hover:bg-[#f0f3f9]",
              );
              const chevron = (
                <Icon
                  name="chevron"
                  size={14}
                  className={cn("transition-transform", isOpen && "rotate-180")}
                />
              );

              if (item.mega) {
                return (
                  <Link
                    key={item.id}
                    href={withLocale(locale, item.href ?? "/akademik")}
                    className={cls}
                    aria-haspopup="true"
                    aria-expanded={mega}
                    aria-controls="mega-akademik"
                    aria-current={active ? "page" : undefined}
                    onMouseEnter={() => openMenu("mega")}
                    onFocus={() => openMenu("mega")}
                  >
                    {item.label}
                    {chevron}
                  </Link>
                );
              }

              if (hasSub) {
                const subId = `nav-sub-${item.id}`;
                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => openMenu(key)}
                  >
                    {item.href ? (
                      <Link
                        href={withLocale(locale, item.href)}
                        className={cls}
                        aria-haspopup="true"
                        aria-expanded={isOpen}
                        aria-controls={subId}
                        aria-current={active ? "page" : undefined}
                        onFocus={() => openMenu(key)}
                        {...tab(item.newTab)}
                      >
                        {item.label}
                        {chevron}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className={cls}
                        aria-haspopup="true"
                        aria-expanded={isOpen}
                        aria-controls={subId}
                        onClick={() => openMenu(key)}
                        onFocus={() => openMenu(key)}
                      >
                        {item.label}
                        {chevron}
                      </button>
                    )}
                    {/* pt-4 menutup celah antara item dan kartu agar hover tidak terputus */}
                    <div
                      id={subId}
                      className={cn(
                        "absolute left-1/2 top-full z-10 -translate-x-1/2 pt-4 transition-[opacity,visibility] duration-200 motion-reduce:transition-none",
                        isOpen ? "visible opacity-100" : "invisible opacity-0",
                      )}
                    >
                      <ul className="min-w-[220px] rounded-2xl bg-white p-2 shadow-[0_10px_40px_rgba(20,41,90,0.22)]">
                        {item.children.map((c) => {
                          const on = isActive(c.href);
                          return (
                            <li key={c.id}>
                              <Link
                                href={withLocale(locale, c.href)}
                                aria-current={on ? "page" : undefined}
                                className={cn(
                                  "block rounded-xl px-4 py-2.5 text-[13px] font-semibold text-deep transition-colors",
                                  on ? "bg-[#e6eaf2]" : "hover:bg-[#f0f3f9]",
                                )}
                                {...tab(c.newTab)}
                              >
                                {c.label}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={withLocale(locale, item.href ?? "/")}
                  className={cls}
                  aria-current={active ? "page" : undefined}
                  onMouseEnter={closeMenu}
                  {...tab(item.newTab)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <LanguageSwitcher />
            <Link
              href={href("/admisi")}
              className="hidden items-center rounded-full bg-deep px-5 py-3 text-[13px] font-bold text-white sm:inline-flex"
            >
              {m.nav.register}
            </Link>
            <button
              type="button"
              className="flex size-11 items-center justify-center rounded-full text-deep lg:hidden"
              aria-label={mobileOpen ? m.a11y.closeMenu : m.a11y.openMenu}
              aria-expanded={mobileOpen}
              aria-controls="menu-mobile"
              onClick={() => setMobileOpen((v) => !v)}
            >
              <Icon name={mobileOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>

        {/* Mega menu (desktop): tinggi wadah dianimasikan lewat grid-template-rows */}
        {hasMega && (
          <div
            className={cn(
              "hidden transition-[grid-template-rows] duration-300 ease-out lg:grid",
              mega ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
            )}
          >
            <div className="overflow-hidden">
              <div
                id="mega-akademik"
                aria-hidden={!mega}
                className={cn(
                  "grid grid-flow-col grid-cols-[1.1fr_1fr_1fr] grid-rows-[150px_150px] gap-2.5 pt-3 transition-opacity duration-300",
                  mega ? "opacity-100" : "pointer-events-none opacity-0",
                )}
                onMouseEnter={() => openMenu("mega")}
              >
                <Link
                  href={href("/akademik")}
                  tabIndex={mega ? 0 : -1}
                  className="group relative row-span-2 overflow-hidden rounded-2xl bg-[#eef3fb] p-[18px]"
                >
                  <b className="mb-1.5 block text-[15px] text-deep">
                    {megaCard.title}
                  </b>
                  <p className="max-w-[75%] text-[13px] leading-relaxed text-muted">
                    {megaCard.text}
                  </p>
                  <div className="absolute inset-x-[18px] bottom-[18px] h-[130px] overflow-hidden rounded-[14px]">
                    <Photo
                      src={megaCard.photoUrl}
                      alt={megaCard.photoAlt}
                      label={m.mega.photo}
                      icon="users"
                      sizes="320px"
                    />
                  </div>
                </Link>
                {tiles.map((lv, i) => (
                  <Link
                    key={lv.key}
                    href={href(`/akademik/${lv.slug}`)}
                    tabIndex={mega ? 0 : -1}
                    className={cn(
                      "group relative overflow-hidden rounded-2xl p-[18px] transition-transform duration-300 hover:-translate-y-0.5",
                      TILE_STYLE[i % TILE_STYLE.length],
                    )}
                  >
                    <b
                      className={cn(
                        "mb-1.5 block text-[15px]",
                        i < 2 ? "text-deep" : "text-white",
                      )}
                    >
                      {lv.short}
                    </b>
                    <p
                      className={cn(
                        "line-clamp-3 max-w-[58%] text-[13px] leading-relaxed",
                        i < 2 ? "text-muted" : "text-[#dce5f5]",
                      )}
                    >
                      {lv.summary}
                    </p>
                    <div className="absolute bottom-3 right-3 h-[72px] w-[112px] overflow-hidden rounded-xl">
                      <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-110">
                        <Photo
                          src={lv.coverUrl}
                          alt={lv.coverAlt}
                          label={lv.short}
                          icon="book"
                          sizes="112px"
                        />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Menu seluler */}
        <div
          id="menu-mobile"
          hidden={!mobileOpen}
          className="mt-2 max-h-[calc(100dvh-8rem)] overflow-y-auto rounded-2xl border-t border-line lg:hidden"
        >
          <nav aria-label={m.a11y.mobileMenu}>
            {items.map((item) => (
              <div key={item.id}>
                {item.href ? (
                  <Link
                    href={withLocale(locale, item.href)}
                    className={cn(
                      "block border-b border-line px-4 py-3.5 text-sm font-semibold text-deep",
                      isActive(item.href) && "bg-soft",
                    )}
                    {...tab(item.newTab)}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <p className="border-b border-line px-4 py-3.5 text-sm font-semibold text-deep">
                    {item.label}
                  </p>
                )}
                {item.mega &&
                  tiles.map((lv) => (
                    <Link
                      key={lv.key}
                      href={href(`/akademik/${lv.slug}`)}
                      className="block border-b border-line bg-soft/60 py-3 pl-8 pr-4 text-sm text-ink"
                    >
                      {lv.name}
                    </Link>
                  ))}
                {item.children.map((c) => (
                  <Link
                    key={c.id}
                    href={withLocale(locale, c.href)}
                    className={cn(
                      "block border-b border-line bg-soft/60 py-3 pl-8 pr-4 text-sm text-ink",
                      isActive(c.href) && "font-semibold text-deep",
                    )}
                    {...tab(c.newTab)}
                  >
                    {c.label}
                  </Link>
                ))}
              </div>
            ))}
            <Link
              href={href("/admisi")}
              className="m-3 flex justify-center rounded-full bg-deep px-5 py-3 text-sm font-bold text-white sm:hidden"
            >
              {m.nav.register}
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
