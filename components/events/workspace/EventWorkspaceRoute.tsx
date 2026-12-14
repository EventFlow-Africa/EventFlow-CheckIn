"use client";

import { EventWorkspacePlaceholder } from "../EventWorkspacePlaceholder";
import { EventWorkspace } from "./EventWorkspace";

/** Demo events (ids start with "demo-") keep their placeholder; real events open the workspace. */
export function EventWorkspaceRoute({ id }: { id: string }) {
  return id.startsWith("demo-") ? <EventWorkspacePlaceholder id={id} /> : <EventWorkspace id={id} />;
}