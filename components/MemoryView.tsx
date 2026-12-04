"use client";

import { useEffect, useState } from "react";
import type { ContextDoc } from "@/lib/harness";
import { AppShell, PageTitle } from "./AppShell";
import { LessonLadder } from "./LessonLadder";

export function MemoryView() {
  const [contextDocs, setContextDocs] = useState<ContextDoc[]>([]);
  const [loadingContext, setLoadingContext] = useState(true);

  useEffect(() => {
    let active = true;

    // Pin the planner's docs: lessons are Claudia-owned, and the standing gates
    // she promotes live in project_context.md.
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
    <PageTitle title="Team memory" desc="What the team learned the hard way, and what it does about it." />
  );

  return (
    <AppShell
      activeChannelId={null}
      header={header}
      contextDocs={contextDocs}
      loadingContext={loadingContext}
    >
      <LessonLadder />
    </AppShell>
  );
}
