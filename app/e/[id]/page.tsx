import { PublicEventView } from "@/components/public/PublicEventView";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Register · EventFlow Check-in" };

// Event ids come from Firestore, so pages render on demand; one placeholder keeps the route valid for static builds.
export function generateStaticParams() {
  return [{ id: "preview" }];
}

export default async function PublicEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PublicEventView id={id} />;
}