"use client";

import { isCloudinaryConfigured, uploadImage, cldUrl } from "@/lib/cloudinary";
import { ACCEPTED_IMAGES, checkImage, toCoverImage } from "@/lib/image";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

/** Event cover picker: choose or drop a photo, it is shrunk and uploaded to Cloudinary, and `onChange` gets the URL. */
export function CoverUpload({ value, onChange, error }: { value: string; onChange: (url: string) => void; error?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [problem, setProblem] = useState("");

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const bad = checkImage(file);
    if (bad) return setProblem(bad);
    if (!isCloudinaryConfigured) return setProblem("Image uploads aren't set up yet. Add your Cloudinary keys (see .env.example).");
    setProblem("");
    setBusy(true);
    setProgress(0);
    try {
      onChange(await uploadImage(await toCoverImage(file), "cover", setProgress));
    } catch (err) {
      setProblem(err instanceof Error ? err.message : "The upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  const shown = problem || error;

  return (
    <div>
      <div className="text-[13px] font-semibold">Cover image <span className="font-normal text-muted">(optional)</span></div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); if (!busy) void pick(e.dataTransfer.files[0]); }}
        className={cn("relative mt-2 overflow-hidden rounded-xl border border-dashed bg-white transition-colors", dragging ? "border-navy bg-navy/[0.04]" : "border-line")}
      >
        {value ? (
          // Shown at its own proportions: full width, height follows the photo, nothing is cropped.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cldUrl(value, "c_limit,w_1400,f_auto,q_auto")} alt="Event cover preview" className="block h-auto w-full" />
        ) : (
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className="flex aspect-[8/3.4] w-full flex-col items-center justify-center gap-2 text-muted transition hover:text-navy disabled:opacity-60">
            <ImagePlus className="size-7" />
            <span className="text-[13px] font-semibold">Upload a cover image</span>
            <span className="text-[12px]">PNG, JPG or WebP up to 5 MB. Drag one here or click to browse.</span>
          </button>
        )}

        <AnimatePresence>
          {busy && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="status" className="absolute inset-0 grid place-items-center bg-white/80 backdrop-blur-sm">
              <div className="w-48 text-center">
                <Loader2 className="mx-auto size-5 animate-spin text-navy" />
                <p className="mt-2 text-[12.5px] font-semibold">{progress > 0 && progress < 100 ? `Uploading ${progress}%` : "Preparing…"}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><motion.div className="h-full rounded-full bg-navy" animate={{ width: `${progress}%` }} /></div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {value && !busy && (
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => input.current?.click()} className="flex h-9 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-[13px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-card active:scale-[0.98]"><ImagePlus className="size-4" /> Change image</button>
          <button type="button" onClick={() => { onChange(""); setProblem(""); }} className="flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] font-semibold text-red-600 transition hover:bg-red-50"><Trash2 className="size-4" /> Remove</button>
        </div>
      )}
      <AnimatePresence>
        {shown && <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 text-[12px] font-medium text-red-600">{shown}</motion.p>}
      </AnimatePresence>
      <input ref={input} type="file" accept={ACCEPTED_IMAGES.join(",")} className="sr-only" tabIndex={-1} onChange={(e) => void pick(e.target.files?.[0])} />
    </div>
  );
}