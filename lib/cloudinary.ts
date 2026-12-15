import { getFirebaseAuth } from "./firebase";

export const isCloudinaryConfigured = !!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

export type UploadKind = "avatar" | "cover";

type Signed = { cloudName: string; apiKey: string; timestamp: number; folder: string; allowed_formats: string; signature: string; error?: string };

/**
 * Uploads an image to Cloudinary with a one-time signature from our server (see /api/cloudinary/sign).
 * Resolves with the permanent https URL. Rejects with a readable Error.
 */
export async function uploadImage(file: Blob, kind: UploadKind, onProgress?: (percent: number) => void): Promise<string> {
  const idToken = await getFirebaseAuth()?.currentUser?.getIdToken();
  if (!idToken) throw new Error("Please sign in again to upload images.");

  const res = await fetch("/api/cloudinary/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
    body: JSON.stringify({ kind }),
  }).catch(() => null);
  if (!res) throw new Error("You appear to be offline.");
  const signed = (await res.json().catch(() => ({}))) as Partial<Signed>;
  if (!res.ok || !signed.signature) throw new Error(signed.error || "Couldn't start the upload. Please try again.");

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signed.apiKey!);
  form.append("timestamp", String(signed.timestamp));
  form.append("folder", signed.folder!);
  form.append("allowed_formats", signed.allowed_formats!);
  form.append("signature", signed.signature);

  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onerror = () => reject(new Error("The upload failed. Check your connection and try again."));
    xhr.onload = () => {
      let body: { secure_url?: string; error?: { message?: string } } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        /* handled below */
      }
      if (xhr.status >= 200 && xhr.status < 300 && body.secure_url) resolve(body.secure_url);
      else reject(new Error(body.error?.message || "The upload failed. Please try again."));
    };
    xhr.send(form);
  });
}

/**
 * Adds delivery transformations to a Cloudinary URL (resize, auto format, auto quality). Other URLs pass through unchanged.
 * e.g. cldUrl(url, "c_fill,w_160,h_160,g_face")
 */
export function cldUrl(url: string, transform = "f_auto,q_auto"): string {
  const m = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/.exec(url);
  if (!m) return url;
  // A version segment (v123…) or a folder means no transformation is present yet.
  const hasTransform = !/^(v\d+\/|eventflow-checkin\/)/.test(m[2]);
  return hasTransform ? url : `${m[1]}${transform}/${m[2]}`;
}