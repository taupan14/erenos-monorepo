import { whatsappHref } from "@/lib/whatsapp";
import type { Locale } from "./i18n";
import type { CareerDetail } from "./types";

/** Tanggal hari ini (YYYY-MM-DD) menurut WIB. */
export const todayJakarta = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

/** Lowongan ditutup bila batas pendaftaran sudah lewat. */
export const isClosed = (deadline: string | null) =>
  !!deadline && deadline < todayJakarta();

export function formatDeadline(deadline: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date(`${deadline}T00:00:00+07:00`));
}

/**
 * Tautan tombol "Lamar": email (mailto), WhatsApp (wa.me), atau URL.
 * Bila tujuan kosong/tidak valid, memakai email sekolah dari Pengaturan; null bila tidak ada sama sekali.
 */
export function applyLink(
  c: Pick<CareerDetail, "apply_type" | "apply_target">,
  opts: {
    fallbackEmail: string | null;
    emailSubject: string;
    whatsappText: string;
  },
): { href: string; external: boolean } | null {
  const target = c.apply_target?.trim() ?? "";
  const mail = (email: string | null) =>
    email
      ? {
          href: `mailto:${email}?subject=${encodeURIComponent(opts.emailSubject)}`,
          external: false,
        }
      : null;

  if (c.apply_type === "url") {
    return /^https?:\/\//i.test(target)
      ? { href: target, external: true }
      : mail(opts.fallbackEmail);
  }
  if (c.apply_type === "whatsapp") {
    const href = whatsappHref(target, opts.whatsappText);
    return href ? { href, external: true } : mail(opts.fallbackEmail);
  }
  return mail(target || opts.fallbackEmail);
}
