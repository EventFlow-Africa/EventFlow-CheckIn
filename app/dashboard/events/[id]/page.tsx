import { EventWorkspaceRoute } from "@/components/events/workspace/EventWorkspaceRoute";
import { buildDemoEvents } from "@/lib/dashboard";

// Demo events are prerendered; events you create get a Firestore id and render on demand.
export function generateStaticParams() {
  return buildDemoEvents("active").map((e) => ({ id: e.id }));
}

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EventWorkspaceRoute id={id} />;
}