export const EMPLOYMENT_TYPES = [
  { value: "full_time", label: "Penuh waktu" },
  { value: "part_time", label: "Paruh waktu" },
  { value: "contract", label: "Kontrak" },
  { value: "internship", label: "Magang" },
  { value: "volunteer", label: "Relawan" },
];

export const APPLY_TYPES = [
  { value: "email", label: "Email" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "url", label: "Tautan (URL)" },
];

export const APPLY_HINT: Record<string, string> = {
  email: "alamat@contoh.com — kosong = memakai email sekolah dari Pengaturan",
  whatsapp:
    "0812… atau 62812… — kosong = memakai email sekolah dari Pengaturan",
  url: "https://… (mis. formulir Google atau situs lowongan)",
};

export const typeLabel = (v: string) =>
  EMPLOYMENT_TYPES.find((t) => t.value === v)?.label ?? v;
