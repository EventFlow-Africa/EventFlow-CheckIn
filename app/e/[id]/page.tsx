import { PublicEventView } from "@/components/public/PublicEventView";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Register · EventFlow Check-in" };

// Event ids come from Firestore, so pages render on demand; one placeholder keeps the route valid for static builds.
export function generateStaticParams() {
  return [{ id: "preview" }];
}

async function Event({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PublicEventView id={id} />;
}

// The id is only known per request, so it is read inside a Suspense boundary.
export default function PublicEventPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div role="status" aria-label="Loading" className="grid min-h-dvh place-items-center"><div className="size-6 animate-spin rounded-full border-2 border-line border-t-navy" /></div>}>
      <Event params={params} />
    </Suspense>
  );
}