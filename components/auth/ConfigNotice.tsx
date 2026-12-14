import { isFirebaseConfigured } from "@/lib/firebase";
import { TriangleAlert } from "lucide-react";

/** Developer-only reminder when the Firebase env vars are missing. Never shown in production builds. */
export function ConfigNotice() {
  if (isFirebaseConfigured || process.env.NODE_ENV === "production") return null;
  return (
    <p role="status" className="mt-6 flex items-start gap-2 rounded-lg bg-amber-50 px-3.5 py-2.5 text-[12px] leading-relaxed text-amber-800">
      <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
      <span>Firebase isn&apos;t configured. Copy <code className="font-semibold">.env.example</code> to <code className="font-semibold">.env.local</code> and add your keys.</span>
    </p>
  );
}