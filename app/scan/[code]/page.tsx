import type { Metadata } from "next";
import { DoorScanner } from "@/components/scan/DoorScanner";

export const metadata: Metadata = { title: "Check-in scanner", robots: { index: false, follow: false } };

// Door codes are created by organizers, so scanner pages render on demand.
export function generateStaticParams() {
  return [{ code: "PREVIEW00" }];
}

export default async function ScanPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <DoorScanner code={code.toUpperCase()} />;
}