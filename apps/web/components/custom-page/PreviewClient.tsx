"use client";

import { useEffect, useState } from "react";
import { normalizePage, type PageData } from "@erenos/shared";
import { PageRenderer } from "./PageRenderer";

/**
 * Pratinjau langsung untuk editor Halaman Khusus di CMS: menerima data lewat postMessage
 * dan hanya dari origin CMS yang diizinkan (NEXT_PUBLIC_CMS_ORIGIN). Data berasal dari staf CMS (tepercaya).
 */
export function PreviewClient({
  allowedOrigin,
}: {
  allowedOrigin: string | null;
}) {
  const [page, setPage] = useState<PageData | null>(null);

  useEffect(() => {
    if (!allowedOrigin) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== allowedOrigin) return;
      const d = e.data as { type?: string; page?: unknown } | null;
      if (d?.type !== "cp-preview") return;
      setPage(normalizePage(d.page));
    };
    window.addEventListener("message", onMessage);
    window.parent?.postMessage({ type: "cp-ready" }, allowedOrigin);
    return () => window.removeEventListener("message", onMessage);
  }, [allowedOrigin]);

  if (!allowedOrigin) {
    return (
      <p className="mx-auto max-w-xl px-6 py-24 text-center text-muted">
        Pratinjau belum aktif: isi NEXT_PUBLIC_CMS_ORIGIN di environment website
        (mis. https://cms.erenos.sch.id atau http://localhost:3001).
      </p>
    );
  }
  if (!page)
    return (
      <p className="px-6 py-24 text-center text-muted">Menunggu editor…</p>
    );
  return <PageRenderer page={page} />;
}
