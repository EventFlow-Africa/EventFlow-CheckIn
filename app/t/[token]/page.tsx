import { TicketView } from "@/components/public/TicketView";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Your ticket · EventFlow Check-in", robots: { index: false } };

// Tokens are created at registration time, so tickets render on demand.
export function generateStaticParams() {
  return [{ token: "preview" }];
}

async function Ticket({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <TicketView token={token} />;
}

export default function TicketPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Suspense fallback={<div role="status" aria-label="Loading" className="grid min-h-dvh place-items-center"><div className="size-6 animate-spin rounded-full border-2 border-line border-t-navy" /></div>}>
      <Ticket params={params} />
    </Suspense>
  );
}