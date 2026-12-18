import type { Metadata } from "next";
import { DoorScanner } from "@/components/scan/DoorScanner";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Check-in scanner", robots: { index: false, follow: false } };

// Door codes are created by organizers, so scanner pages render on demand.
export function generateStaticParams() {
  return [{ code: "PREVIEW00" }];
}

async function Scanner({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <DoorScanner code={code.toUpperCase()} />;
}

export default function ScanPage({ params }: { params: Promise<{ code: string }> }) {
  return (
    <Suspense fallback={<div role="status" aria-label="Loading" className="grid min-h-dvh place-items-center"><div className="size-6 animate-spin rounded-full border-2 border-line border-t-navy" /></div>}>
      <Scanner params={params} />
    </Suspense>
  );
}