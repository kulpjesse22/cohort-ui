"use client";

import { useEffect, useState } from "react";
import type { ContextDoc } from "@/lib/harness";
import { AppShell, PageTitle } from "./AppShell";
import { TeamTimeline } from "./TeamTimeline";

export function ProjectView() {
  const [contextDocs, setContextDocs] = useState<ContextDoc[]>([]);
  const [loadingContext, setLoadingContext] = useState(true);

  useEffect(() => {
    let active = true;

    // The project view pins the planner's own docs: what this project is, and
    // what is currently queued.
    fetch("/api/context/claudia")
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        setContextDocs(json.docs ?? []);
        setLoadingContext(false);
      })
      .catch(() => active && setLoadingContext(false));

    return () => {
      active = false;
    };
  }, []);

  const header = (
    <PageTitle title="Project timeline" desc="All work across the team, humans and agents, newest first." />
  );

  return (
    <AppShell
      activeChannelId={null}
      header={header}
      contextDocs={contextDocs}
      loadingContext={loadingContext}
    >
      <TeamTimeline />
    </AppShell>
  );
}
