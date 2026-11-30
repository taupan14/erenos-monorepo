import Link from "next/link";
import { PageBanner } from "@/components/ui/PageBanner";
import { Reveal } from "@/components/ui/Reveal";
import { formatDeadline } from "@/lib/careers";
import { getCareers } from "@/lib/data";
import { localeHref } from "@/lib/i18n";
import { loc } from "@/lib/localize";
import { getMessages } from "@/lib/messages";
import { pageMetadata, resolveLocale } from "@/lib/seo";
import { btnDark } from "@/lib/ui";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata(await resolveLocale(params), "careers", "/karir");
}

const chip =
  "rounded-full bg-soft px-3 py-1 text-xs font-semibold text-primary";

export default async function CareersPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const m = getMessages(locale);
  const jobs = await getCareers();

  return (
    <>
      <PageBanner
        title={m.pages.careers.title}
        highlight={m.pages.careers.highlight}
        crumbs={[
          { label: m.nav.home, href: localeHref(locale, "/") },
          { label: m.nav.careers },
        ]}
        m={m}
      />

      <section className="mx-auto max-w-[1000px] px-5 py-14 sm:px-8">
        <p className="mb-8 max-w-2xl leading-relaxed text-muted">
          {m.careers.intro}
        </p>

        {jobs.length === 0 ? (
          <div className="rounded-2xl bg-soft p-8 text-center">
            <p className="font-serif text-xl font-bold text-deep">
              {m.careers.empty}
            </p>
            <p className="mx-auto mt-2 max-w-md text-muted">
              {m.careers.emptyHint}
            </p>
            <Link
              href={localeHref(locale, "/kontak")}
              className={`${btnDark} mt-5`}
            >
              {m.careers.emptyCta}
            </Link>
          </div>
        ) : (
          <ul className="grid gap-4">
            {jobs.map((j, i) => {
              const title = loc(j, "title", locale) ?? j.title;
              const dept = loc(j, "department", locale);
              const place = loc(j, "location", locale);
              const summary = loc(j, "summary", locale);
              const type =
                m.careers.types[
                  j.employment_type as keyof typeof m.careers.types
                ] ?? j.employment_type;
              return (
                <li key={j.id}>
                  <Reveal delay={i * 60}>
                    <Link
                      href={localeHref(locale, `/karir/${j.slug}`)}
                      className="group block rounded-2xl bg-white p-6 shadow-[0_6px_24px_rgba(20,41,90,0.12)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(20,41,90,0.18)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={chip}>{type}</span>
                        {dept && <span className={chip}>{dept}</span>}
                        {place && <span className={chip}>{place}</span>}
                      </div>
                      <h2 className="mt-3 font-serif text-2xl font-bold text-deep">
                        {title}
                      </h2>
                      {summary && (
                        <p className="mt-2 leading-relaxed text-muted">
                          {summary}
                        </p>
                      )}
                      <p className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="text-muted">
                          {j.deadline
                            ? `${m.careers.deadline}: ${formatDeadline(j.deadline, locale)}`
                            : m.careers.noDeadline}
                        </span>
                        <span className="font-bold text-primary underline-offset-4 group-hover:underline">
                          {m.careers.detail} →
                        </span>
                      </p>
                    </Link>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
