import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/ui/PageBanner";
import { Prose } from "@/components/ui/Prose";
import { applyLink, formatDeadline, isClosed } from "@/lib/careers";
import { getCareerBySlug, getSiteSettings } from "@/lib/data";
import { alternatesFor, fmt, localeHref } from "@/lib/i18n";
import { loc } from "@/lib/localize";
import { getMessages } from "@/lib/messages";
import { resolveLocale } from "@/lib/seo";
import { btnGold } from "@/lib/ui";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const job = await getCareerBySlug(slug);
  if (!job) return {};
  return {
    title: loc(job, "title", locale) ?? job.title,
    description: loc(job, "summary", locale) ?? undefined,
    alternates: alternatesFor(locale, `/karir/${slug}`),
  };
}

const chip =
  "rounded-full bg-soft px-3 py-1 text-xs font-semibold text-primary";
const h2 =
  "mb-4 font-serif text-[clamp(1.375rem,2.6vw,1.75rem)] font-bold text-deep";

export default async function CareerPage({ params }: Props) {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const m = getMessages(locale);

  const [job, settings] = await Promise.all([
    getCareerBySlug(slug),
    getSiteSettings(),
  ]);
  if (!job) notFound();

  const title = loc(job, "title", locale) ?? job.title;
  const dept = loc(job, "department", locale);
  const place = loc(job, "location", locale);
  const summary = loc(job, "summary", locale);
  const description = loc(job, "description", locale);
  const requirements = loc(job, "requirements", locale);
  const type =
    m.careers.types[job.employment_type as keyof typeof m.careers.types] ??
    job.employment_type;
  const closed = isClosed(job.deadline);
  const link = applyLink(job, {
    fallbackEmail: settings?.email ?? null,
    emailSubject: fmt(m.careers.emailSubject, { title }),
    whatsappText: fmt(m.careers.whatsappText, { title }),
  });

  return (
    <>
      <PageBanner
        title={title}
        crumbs={[
          { label: m.nav.home, href: localeHref(locale, "/") },
          { label: m.nav.careers, href: localeHref(locale, "/karir") },
          { label: title },
        ]}
        m={m}
      />

      <div className="mx-auto grid max-w-[1100px] gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_340px] lg:gap-12">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={chip}>{type}</span>
            {dept && <span className={chip}>{dept}</span>}
            {place && <span className={chip}>{place}</span>}
          </div>
          {summary && (
            <p className="mt-5 text-lg leading-relaxed text-muted">{summary}</p>
          )}

          {description && (
            <section className="mt-10">
              <h2 className={h2}>{m.careers.descriptionTitle}</h2>
              <Prose html={description} />
            </section>
          )}
          {requirements && (
            <section className="mt-10">
              <h2 className={h2}>{m.careers.requirementsTitle}</h2>
              <Prose html={requirements} />
            </section>
          )}

          <Link
            href={localeHref(locale, "/karir")}
            className="mt-12 inline-block text-sm font-bold text-primary underline underline-offset-4"
          >
            ← {m.careers.back}
          </Link>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl bg-white p-6 shadow-[0_6px_24px_rgba(20,41,90,0.14)] sm:p-7">
            <h2 className="font-serif text-xl font-bold text-deep">
              {m.careers.applyTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {m.careers.applyHint}
            </p>
            <p className="mt-4 text-sm font-semibold text-deep">
              {job.deadline
                ? `${m.careers.deadline}: ${formatDeadline(job.deadline, locale)}`
                : m.careers.noDeadline}
            </p>
            {closed ? (
              <p
                role="status"
                className="mt-5 rounded-xl bg-soft px-4 py-3 text-sm font-semibold text-deep"
              >
                {m.careers.closed}
              </p>
            ) : (
              link && (
                <a
                  href={link.href}
                  {...(link.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className={`${btnGold} mt-5 w-full justify-center`}
                >
                  {m.careers.apply}
                </a>
              )
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
