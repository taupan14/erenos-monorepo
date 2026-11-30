import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CareerForm, type CareerItem } from "@/components/career/CareerForm";
import { UUID_RE } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Ubah lowongan" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tersimpan?: string }>;
};

export default async function EditCareerPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { tersimpan } = await searchParams;
  if (!UUID_RE.test(id)) notFound();

  const supabase = await createClient();
  const { data: r } = await supabase
    .from("careers")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!r) notFound();

  const s = (v: unknown) => (typeof v === "string" ? v : "");
  const item: CareerItem = {
    id,
    slug: s(r.slug),
    title: s(r.title),
    title_en: s(r.title_en),
    department: s(r.department),
    department_en: s(r.department_en),
    summary: s(r.summary),
    summary_en: s(r.summary_en),
    location: s(r.location),
    location_en: s(r.location_en),
    description: s(r.description),
    description_en: s(r.description_en),
    requirements: s(r.requirements),
    requirements_en: s(r.requirements_en),
    employment_type: s(r.employment_type) || "full_time",
    deadline: s(r.deadline),
    apply_type: s(r.apply_type) || "email",
    apply_target: s(r.apply_target),
    status: s(r.status) || "draft",
  };
  return <CareerForm item={item} saved={tersimpan === "1"} />;
}
