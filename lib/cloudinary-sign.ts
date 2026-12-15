import { createHash } from "node:crypto";

/**
 * Cloudinary upload signature: SHA-1 of the sorted `key=value` pairs joined with `&`, with the API secret appended.
 * `file`, `api_key`, `cloud_name` and `resource_type` are never part of it.
 */
export function signParams(params: Record<string, string | number>, secret: string): string {
  const base = Object.keys(params)
    .filter((k) => !["file", "api_key", "cloud_name", "resource_type"].includes(k) && params[k] !== "")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(base + secret).digest("hex");
}