// Temporary diagnostic. Shows whether the server can load firebase-admin.
// Never prints secret values. Delete this file once everything works.
export async function GET(req: Request) {
  const out: Record<string, unknown> = {
    node: process.version,
    hasClientEmail: Boolean(process.env.FIREBASE_ADMIN_CLIENT_EMAIL),
    hasPrivateKey: Boolean(process.env.FIREBASE_ADMIN_PRIVATE_KEY),
    privateKeyLooksRight: /BEGIN PRIVATE KEY/.test(
      (process.env.FIREBASE_ADMIN_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
    ),
    hasProjectId: Boolean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
  };
  try {
    await import("firebase-admin/app");
    await import("firebase-admin/firestore");
    await import("firebase-admin/auth");
    out.firebaseAdminLoads = true;
  } catch (e) {
    out.firebaseAdminLoads = false;
    out.error = e instanceof Error ? e.message.slice(0, 400) : String(e);
  }
  try {
    const mod = await import("@/lib/admin-server");
    out.adminServicesReady = Boolean(mod.adminServices());
  } catch (e) {
    out.adminServicesReady = false;
    out.adminError = e instanceof Error ? e.message.slice(0, 400) : String(e);
  }
  const step = async (name: string, fn: () => unknown) => {
    try {
      const v = await fn();
      out[name] = v === undefined ? "ok" : v;
    } catch (e) {
      out[name] = "FAILED: " + (e instanceof Error ? e.message.slice(0, 300) : String(e));
    }
  };
  await step("readHeaders", () => req.headers.get("authorization") ?? "none");
  await step("readUrl", () => new URL(req.url).pathname);
  await step("responseJson", () => Response.json({ a: 1 }, { status: 200, headers: { "Cache-Control": "no-store" } }).status);
  await step("requireAdminNoToken", async () => {
    const mod = await import("@/lib/admin-server");
    const r = await mod.requireAdmin(req);
    return r instanceof Response ? "returned " + r.status : "admin";
  });
  await step("adminRouteLoads", async () => {
    await import("@/app/api/admin/route");
    return "ok";
  });
  return new Response(JSON.stringify(out, null, 2), {
    status: 200,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}