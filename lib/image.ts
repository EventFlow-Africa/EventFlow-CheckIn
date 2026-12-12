export const ACCEPTED_IMAGES = ["image/png", "image/jpeg", "image/webp"];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Validates an image file; returns an error message or null. */
export function checkImage(file: File): string | null {
  if (!ACCEPTED_IMAGES.includes(file.type)) return "Use a PNG, JPG or WebP image.";
  if (file.size > MAX_IMAGE_BYTES) return "That image is larger than 5 MB.";
  return null;
}

/** Centre-crops to a square and downsizes, returning a compact JPEG data URL. */
export async function toSquareAvatar(file: File, size = 256): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}