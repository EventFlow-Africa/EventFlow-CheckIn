import { ComingSoon } from "@/components/dashboard/ComingSoon";
import { REAL_EVENTS, buildDemoEvents } from "@/lib/dashboard";

// TODO: replace with real event ids from your API.
export function generateStaticParams() {
  return [...REAL_EVENTS, ...buildDemoEvents("active")].map((e) => ({ id: e.id }));
}

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ComingSoon title="Event workspace" note={`Registrations, access and check-in for "${id}" will live here.`} />;
}