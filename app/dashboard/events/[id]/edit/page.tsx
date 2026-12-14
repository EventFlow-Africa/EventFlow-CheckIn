import { EditEventView } from "@/components/events/wizard/EditEventView";
import { buildDemoEvents } from "@/lib/dashboard";

export function generateStaticParams() {
  return buildDemoEvents("active").map((e) => ({ id: e.id }));
}

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditEventView id={id} />;
}