"use client";

import { cldUrl } from "@/lib/cloudinary";
import { initialsOf, type Profile } from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { useState } from "react";

/** Profile photo with an initials fallback (also used when the photo URL fails to load). */
export function Avatar({ profile, className }: { profile: Profile; className?: string }) {
  const [failedUrl, setFailedUrl] = useState("");
  const failed = failedUrl === profile.photoUrl;

  return (
    <span title={profile.name} className={cn("grid shrink-0 place-items-center overflow-hidden rounded-full bg-navy/10 font-bold text-navy", className)}>
      {profile.photoUrl && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cldUrl(profile.photoUrl, "c_fill,g_face,w_160,h_160,f_auto,q_auto")} alt={profile.name} referrerPolicy="no-referrer" onError={() => setFailedUrl(profile.photoUrl)} className="size-full object-cover" />
      ) : (
        initialsOf(profile.name)
      )}
    </span>
  );
}