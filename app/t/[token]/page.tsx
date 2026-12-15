import { TicketView } from "@/components/public/TicketView";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Your ticket · EventFlow Check-in", robots: { index: false } };

// Tokens are created at registration time, so tickets render on demand.
export function generateStaticParams() {
  return [{ token: "preview" }];
}

export default async function TicketPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <TicketView token={token} />;
}