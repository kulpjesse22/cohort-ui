"use client";

import { useCallback } from "react";
import { useLocalState } from "./useLocalState";
import type { ReviewHandoff } from "./reviews";

/**
 * A verdict you gave from this browser: Approve, or Request changes with a
 * note. Like the review settings, it is kept in the browser and nothing is
 * written to the repo; the screen says so wherever one is shown.
 */
export type LocalVerdict = { verdict: "Approved" | "Revise"; note?: string };
export type LocalVerdicts = Record<string, LocalVerdict>;

const KEY = "cohort-local-verdicts";
const NONE: LocalVerdicts = {};

function parse(raw: unknown): LocalVerdicts {
  if (!raw || typeof raw !== "object") return NONE;
  const out: LocalVerdicts = {};
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    const one = v as Partial<LocalVerdict> | null;
    if (one && (one.verdict === "Approved" || one.verdict === "Revise")) {
      out[id] = { verdict: one.verdict, note: typeof one.note === "string" ? one.note : undefined };
    }
  }
  return out;
}

export function useLocalVerdicts() {
  const [verdicts, setVerdicts] = useLocalState(KEY, NONE, parse);
  const give = useCallback(
    (id: string, v: LocalVerdict | null) => {
      const next = { ...verdicts };
      if (v) next[id] = v;
      else delete next[id];
      setVerdicts(next);
    },
    [verdicts, setVerdicts],
  );
  return [verdicts, give] as const;
}

/**
 * Lays your verdicts over the handoffs before they are resolved, so every
 * surface (Reviews, the Board, My agents) agrees: an approval closes the
 * handoff, a request for changes sends it back to its author with your note.
 * Only an open handoff takes one.
 */
export function withLocalVerdicts(items: ReviewHandoff[], verdicts: LocalVerdicts): ReviewHandoff[] {
  return items.map((item) => {
    const v = verdicts[item.id];
    if (!v || (item.state !== "waiting" && item.state !== "reviewing")) return item;
    if (v.verdict === "Approved") return { ...item, state: "done", verdict: "Approved", completedMinutesAgo: 0 };
    return { ...item, state: "revising", fixes: v.note ? [v.note] : item.fixes };
  });
}
