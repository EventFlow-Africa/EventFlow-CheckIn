"use client";

import { Avatar } from "@/components/dashboard/Avatar";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { Field, TextInput } from "@/components/events/fields";
import { isCloudinaryConfigured, uploadImage } from "@/lib/cloudinary";
import { ACCEPTED_IMAGES, checkImage, toSquareAvatar } from "@/lib/image";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { Camera, Check, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

type Status = "idle" | "saving" | "saved";

export function ProfileForm() {
  const { profile, saveProfile, notify } = useDashboard();
  const shake = useAnimationControls();
  const fileInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(profile.name);
  const [photo, setPhoto] = useState(profile.photoUrl); // what the avatar shows: the saved URL, or a local preview
  const [pending, setPending] = useState<Blob | null>(null); // a newly picked photo, uploaded when you press Save
  const [progress, setProgress] = useState(0);
  const [nameError, setNameError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<Status>("idle");

  const dirty = name.trim() !== profile.name || photo !== profile.photoUrl;
  const clearPreview = () => setPhoto((p) => { if (p.startsWith("blob:")) URL.revokeObjectURL(p); return ""; });

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const problem = checkImage(file);
    if (problem) return setPhotoError(problem);
    setPhotoError("");
    setProcessing(true);
    try {
      const square = await toSquareAvatar(file);
      setPhoto((old) => { if (old.startsWith("blob:")) URL.revokeObjectURL(old); return URL.createObjectURL(square); });
      setPending(square);
    } catch {
      setPhotoError("We couldn't read that image. Try another one.");
    } finally {
      setProcessing(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "saving" || processing) return;
    if (name.trim().length < 2) {
      setNameError("Enter your name (at least 2 characters).");
      void shake.start({ x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.4 } });
      requestAnimationFrame(() => document.querySelector<HTMLElement>('form [aria-invalid="true"]')?.focus());
      return;
    }
    if (!dirty) return notify("No changes to save.");
    if (pending && !isCloudinaryConfigured) return setPhotoError("Photo uploads aren't set up yet. Add your Cloudinary keys (see .env.example).");
    setStatus("saving");
    setProgress(0);
    try {
      const photoUrl = pending ? await uploadImage(pending, "avatar", setProgress) : photo;
      await saveProfile({ name: name.trim(), photoUrl });
      if (photo.startsWith("blob:")) URL.revokeObjectURL(photo);
      setPhoto(photoUrl);
      setPending(null);
    } catch (err) {
      setStatus("idle");
      setPhotoError(err instanceof Error ? err.message : "We couldn't save your profile. Please try again.");
      return;
    }
    setStatus("saved");
    notify("Profile saved.");
    setTimeout(() => setStatus("idle"), 1800);
  };

  return (
    <motion.form animate={shake} onSubmit={submit} noValidate className="mt-6 max-w-[640px]">
      <div className="text-[13px] font-semibold">Profile photo <span className="font-normal text-muted">(optional)</span></div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); void pick(e.dataTransfer.files[0]); }}
        className={cn(
          "mt-3 flex flex-wrap items-center gap-5 rounded-xl border border-dashed bg-white p-4 transition-colors",
          dragging ? "border-navy bg-navy/[0.04]" : "border-line",
        )}
      >
        <button type="button" onClick={() => fileInput.current?.click()} aria-label="Choose a profile photo" className="group relative rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy">
          <Avatar profile={{ name: name || profile.name, photoUrl: photo }} className="size-20 text-2xl" />
          <span className="absolute inset-0 grid place-items-center rounded-full bg-ink/55 text-white opacity-0 transition-opacity group-hover:opacity-100">
            {processing ? <Loader2 className="size-5 animate-spin" /> : <Camera className="size-5" />}
          </span>
        </button>
        <div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => fileInput.current?.click()} disabled={processing} className="flex h-9 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-[13px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-card active:scale-[0.98] disabled:opacity-60">
              {processing ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />} {photo ? "Change photo" : "Upload photo"}
            </button>
            <AnimatePresence>
              {photo && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  onClick={() => { clearPreview(); setPending(null); setPhotoError(""); }}
                  className="flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 className="size-4" /> Remove
                </motion.button>
              )}
            </AnimatePresence>
          </div>
          <p className="mt-2 text-[12px] text-muted">PNG, JPG or WebP up to 5 MB. Drag a photo here or click to browse. It&apos;s cropped to a square.</p>
          <AnimatePresence>
            {photoError && (
              <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 text-[12px] font-medium text-red-600">{photoError}</motion.p>
            )}
          </AnimatePresence>
        </div>
        <input ref={fileInput} type="file" accept={ACCEPTED_IMAGES.join(",")} className="sr-only" tabIndex={-1} onChange={(e) => void pick(e.target.files?.[0])} />
      </div>

      <Field label="Display name" error={nameError} className="mt-6">
        {(a) => <TextInput {...a} name="displayName" autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); setNameError(""); }} className="font-medium" />}
      </Field>

      <button
        type="submit"
        disabled={status === "saving" || processing}
        className={cn(
          "mt-6 flex h-11 items-center gap-2 rounded-lg px-5 text-[14px] font-semibold text-white transition-all active:scale-[0.98]",
          status === "saved" ? "bg-emerald-600" : "bg-navy shadow-[0_10px_24px_-12px_rgb(11_11_110/0.8)] hover:-translate-y-0.5 hover:bg-navy-deep",
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={status} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }} className="flex items-center gap-2">
            {status === "saving" && <><Loader2 className="size-4 animate-spin" /> {pending && progress > 0 && progress < 100 ? `Uploading ${progress}%` : "Saving…"}</>}
            {status === "saved" && <><Check className="size-4" /> Saved</>}
            {status === "idle" && "Save profile"}
          </motion.span>
        </AnimatePresence>
      </button>
    </motion.form>
  );
}