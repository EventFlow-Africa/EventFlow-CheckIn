import { signParams } from "@/lib/cloudinary-sign";

/**
 * Signs a Cloudinary upload for a signed-in organizer with a verified email.
 * The browser never sees the API secret; each signature is tied to the user's own folder and expires within minutes.
 */

const KINDS = { avatar: "avatars", cover: "covers" } as const;
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Checks a Firebase ID token with Google's public lookup endpoint (no admin SDK or service account needed). */
async function verifiedUid(idToken: string): Promise<string | null> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) return null;
  const emulator = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST;
  const base = emulator ? `http://${emulator}/identitytoolkit.googleapis.com` : "https://identitytoolkit.googleapis.com";
  try {
    const res = await fetch(`${base}/v1/accounts:lookup?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const user = ((await res.json()) as { users?: { localId?: string; emailVerified?: boolean }[] }).users?.[0];
    return user?.localId && user.emailVerified ? user.localId : null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !secret) return json({ error: "Image uploads aren't set up on the server yet." }, 503);

  const token = /^Bearer (.+)$/.exec(req.headers.get("authorization") ?? "")?.[1];
  const uid = token ? await verifiedUid(token) : null;
  if (!uid) return json({ error: "Please sign in with a verified email to upload images." }, 401);

  const kind = ((await req.json().catch(() => ({}))) as { kind?: string }).kind;
  if (kind !== "avatar" && kind !== "cover") return json({ error: "Unknown upload type." }, 400);

  const params = {
    folder: `eventflow-checkin/${uid}/${KINDS[kind]}`,
    timestamp: Math.floor(Date.now() / 1000),
    allowed_formats: "jpg,png,webp",
  };
  return json({ cloudName, apiKey, ...params, signature: signParams(params, secret) });
}