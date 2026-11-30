import type { Metadata } from "next";
import { CareerForm } from "@/components/career/CareerForm";

export const metadata: Metadata = { title: "Tambah lowongan" };

export default function NewCareerPage() {
  return <CareerForm item={null} />;
}
