"use client";

import { useState } from "react";
import {
  MediaPickDialog,
  type PickedMedia,
} from "@/components/media/MediaPickDialog";
import { BTN_OUTLINE } from "@/components/ui/form";
import { mediaPublicUrl } from "@/lib/media";

/** Pemilih satu gambar dari Media, terkendali dari luar (nilai = path penyimpanan). */
export function MediaField({
  path,
  onPick,
  onClear,
}: {
  path: string;
  onPick: (m: PickedMedia) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-center gap-3">
      {path ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={mediaPublicUrl(path)}
          alt=""
          className="h-12 w-16 rounded-md border border-line object-cover"
        />
      ) : (
        <div className="h-12 w-16 rounded-md border border-dashed border-line bg-soft" />
      )}
      <button
        type="button"
        className={`${BTN_OUTLINE} !h-9 !px-3`}
        onClick={() => setOpen(true)}
      >
        {path ? "Ganti" : "Pilih dari Media"}
      </button>
      {path && (
        <button
          type="button"
          className="text-sm font-semibold text-red-700 underline"
          onClick={onClear}
        >
          Hapus
        </button>
      )}
      <MediaPickDialog
        open={open}
        onClose={() => setOpen(false)}
        onPick={(m) => {
          onPick(m);
          setOpen(false);
        }}
      />
    </div>
  );
}
