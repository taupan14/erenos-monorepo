"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { slugify } from "@erenos/shared";
import { EMAIL_RE } from "@/lib/accounts";
import { getCurrentStaff } from "@/lib/auth";
import { APPLY_TYPES, EMPLOYMENT_TYPES } from "@/lib/careers";
import { whatsappLink } from "@/lib/inquiry";
import { UUID_RE } from "@/lib/media";
import { revalidateWeb } from "@/lib/revalidate";
import { createClient } from "@/lib/supabase/server";

export type CareerState = {
  status: "idle" | "ok" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
  nonce: number;
};

const STATUSES = ["draft", "published", "archived"];
const NO_SESSION = "Sesi berakhir. Muat ulang halaman dan masuk kembali.";

type Db = Awaited<ReturnType<typeof createClient>>;

async function uniqueSlug(supabase: Db, base: string): Promise<string> {
  const root = base || "lowongan";
  const { data } = await supabase
    .from("careers")
    .select("slug")
    .like("slug", `${root}%`);
  const taken = new Set((data ?? []).map((r) => String(r.slug)));
  if (!taken.has(root)) return root;
  for (let i = 2; i < 1000; i++)
    if (!taken.has(`${root}-${i}`)) return `${root}-${i}`;
  return `${root}-${Date.now()}`;
}

export async function saveCareer(
  prev: CareerState,
  fd: FormData,
): Promise<CareerState> {
  const nonce = prev.nonce + 1;
  if (!(await getCurrentStaff()))
    return { status: "error", message: NO_SESSION, nonce };

  const get = (n: string) => String(fd.get(n) ?? "").trim();
  const id = get("id");
  if (id && !UUID_RE.test(id))
    return { status: "error", message: "ID tidak valid.", nonce };

  const values: Record<string, string> = {};
  for (const n of [
    "title",
    "title_en",
    "department",
    "department_en",
    "summary",
    "summary_en",
    "location",
    "location_en",
    "employment_type",
    "deadline",
    "apply_type",
    "apply_target",
    "status",
  ])
    values[n] = get(n);
  const description = String(fd.get("description") ?? "");
  const requirements = String(fd.get("requirements") ?? "");
  const descriptionEn = String(fd.get("description_en") ?? "");
  const requirementsEn = String(fd.get("requirements_en") ?? "");
  if (get("intent") === "publish") values.status = "published";

  const errors: Record<string, string> = {};
  const max = (n: string, len: number) => {
    if ((values[n] ?? "").length > len) errors[n] = `Maksimal ${len} karakter.`;
  };
  if (!values.title) errors.title = "Judul wajib diisi.";
  max("title", 150);
  max("title_en", 150);
  max("department", 100);
  max("department_en", 100);
  max("summary", 300);
  max("summary_en", 300);
  max("location", 100);
  max("location_en", 100);
  for (const [n, v] of [
    ["description", description],
    ["requirements", requirements],
    ["description_en", descriptionEn],
    ["requirements_en", requirementsEn],
  ] as const) {
    if (v.length > 100_000) errors[n] = "Terlalu panjang.";
  }
  if (!EMPLOYMENT_TYPES.some((t) => t.value === values.employment_type))
    errors.employment_type = "Tipe tidak valid.";
  if (values.deadline && !/^\d{4}-\d{2}-\d{2}$/.test(values.deadline))
    errors.deadline = "Tanggal tidak valid.";
  if (!APPLY_TYPES.some((t) => t.value === values.apply_type))
    errors.apply_type = "Cara melamar tidak valid.";
  if (!STATUSES.includes(values.status ?? ""))
    errors.status = "Status tidak valid.";

  const target = values.apply_target ?? "";
  if (target) {
    if (values.apply_type === "email" && !EMAIL_RE.test(target))
      errors.apply_target = "Alamat email tidak valid.";
    else if (values.apply_type === "whatsapp" && !whatsappLink(target))
      errors.apply_target = "Nomor WhatsApp tidak valid.";
    else if (values.apply_type === "url" && !/^https?:\/\/\S+$/i.test(target))
      errors.apply_target = "Isi dengan URL lengkap (https://…).";
    else if (target.length > 500)
      errors.apply_target = "Maksimal 500 karakter.";
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Periksa kembali isian yang ditandai.",
      fieldErrors: errors,
      values,
      nonce,
    };
  }

  const payload: Record<string, unknown> = {
    title: values.title,
    title_en: values.title_en || null,
    department: values.department || null,
    department_en: values.department_en || null,
    summary: values.summary || null,
    summary_en: values.summary_en || null,
    location: values.location || null,
    location_en: values.location_en || null,
    employment_type: values.employment_type,
    description,
    description_en: descriptionEn || null,
    requirements,
    requirements_en: requirementsEn || null,
    deadline: values.deadline || null,
    apply_type: values.apply_type,
    apply_target: target || null,
    status: values.status,
  };

  const supabase = await createClient();

  if (!id) {
    payload.slug = await uniqueSlug(supabase, slugify(values.title ?? "", 70));
    const { data, error } = await supabase
      .from("careers")
      .insert(payload)
      .select("id")
      .single();
    if (error)
      return {
        status: "error",
        message: `Gagal menyimpan: ${error.message}`,
        values,
        nonce,
      };
    await revalidateWeb();
    revalidatePath("/karir");
    redirect(`/karir/${data.id}?tersimpan=1`);
  }

  const { data, error } = await supabase
    .from("careers")
    .update(payload)
    .eq("id", id)
    .select("id");
  if (error)
    return {
      status: "error",
      message: `Gagal menyimpan: ${error.message}`,
      values,
      nonce,
    };
  if (!data?.length)
    return {
      status: "error",
      message: "Lowongan tidak ditemukan atau tidak ada hak akses.",
      values,
      nonce,
    };

  const rv = await revalidateWeb();
  revalidatePath("/karir");
  return {
    status: "ok",
    message: rv.ok
      ? "Tersimpan. Website sudah diperbarui."
      : "Tersimpan. Website akan ikut berubah dalam sekitar 5 menit.",
    values,
    nonce,
  };
}

export async function deleteCareer(
  id: string,
): Promise<{ error: string } | void> {
  if (!(await getCurrentStaff())) return { error: NO_SESSION };
  if (!UUID_RE.test(id)) return { error: "ID tidak valid." };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("careers")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) return { error: `Gagal menghapus: ${error.message}` };
  if (!data?.length)
    return { error: "Lowongan tidak ditemukan atau tidak ada hak akses." };
  await revalidateWeb();
  revalidatePath("/karir");
  redirect("/karir");
}
