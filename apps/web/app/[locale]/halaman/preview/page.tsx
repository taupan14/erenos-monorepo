import type { Metadata } from "next";
import { PreviewClient } from "@/components/custom-page/PreviewClient";

export const metadata: Metadata = {
  title: "Pratinjau Halaman Khusus",
  robots: { index: false, follow: false },
};

/** Hanya dipakai di dalam iframe editor CMS; isinya dikirim lewat postMessage. */
export default function CustomPagePreview() {
  return (
    <PreviewClient allowedOrigin={process.env.NEXT_PUBLIC_CMS_ORIGIN ?? null} />
  );
}
