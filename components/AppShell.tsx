"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { ContextDoc } from "@/lib/harness";
import { Sidebar } from "./Sidebar";
import { ContextRail } from "./ContextRail";
import { CommandPalette } from "./CommandPalette";
import { LeadHandoffIndicator, type HandoffDetails } from "./LeadHandoffIndicator";
import { AgentActivityBar } from "./AgentActivityBar";
import type { AgentStatus } from "@/lib/realtime/status";
import { MenuIcon, PanelRightIcon, SearchIcon } from "./Icons";
import { useLocalState } from "@/lib/useLocalState";

const ACTIVITY_STATES: Array<{ label: string; details: HandoffDetails }> = [
  {
    label: "Checking scope...",
    details: {
      from: "Jesse",
      to: "Claudia",
      why: "A new request needs scope, routing, and dependency checks before workers touch it.",
      source: "Agents/planning.md",
      next: "Claudia turns intent into an executable task contract.",
    },
  },
  {
    label: "Assigning builder...",
    details: {
      from: "Claudia",
      to: "Augustus",
      why: "The lead has approved the path and is handing execution to a scoped builder.",
      source: "Agents/tasks/augustus.md",
      next: "Builder ships work back with notes, constraints, and changed files.",
    },
  },
  {
    label: "Reviewing fixes...",
    details: {
      from: "Augustus",
      to: "Athena",
      why: "Execution is separate from judgment, so review happens before work is called done.",
      source: "Agents/handoffs/",
      next: "Reviewer either approves, requests fixes, or writes a lesson.",
    },
  },
  {
    label: "Writing to record...",
    details: {
      from: "Athena",
      to: "Cohort memory",
      why: "The outcome needs to become durable context, not disappear into chat history.",
      source: "Agents/lessons/INDEX.md",
      next: "Future agents read the updated record before acting.",
    },
  },
];

/**
 * A screen's name in the header. The header is a single 44px row and says
 * one thing; what the screen is stays in the markup for a screen reader.
 */
export function PageTitle({ title, desc, lead }: { title: ReactNode; desc?: ReactNode; lead?: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      {lead}
      <h1 className="shrink-0 truncate text-ui font-medium text-ink">{title}</h1>
      {desc && <p className="sr-only">{desc}</p>}
    </div>
  );
}

const RAIL_KEY = "cohort-rail";
const parseShown = (raw: unknown) => raw === true;

export function AppShell({
  activeChannelId,
  header,
  contextDocs,
  citedDocs,
  loadingContext,
  liveStatuses,
  presence,
  rail = true,
  children,
}: {
  /** null on profile pages, so no channel row falsely reads as active. */
  activeChannelId: string | null;
  header: ReactNode;
  contextDocs?: ContextDoc[];
  /** Documents the agent surfaced in conversation, shown above channel pins. */
  citedDocs?: ContextDoc[];
  loadingContext?: boolean;
  /**
   * The pinned-context rail. Off where the page brings its own panels and has
   * no repo documents to pin (reviews, settings).
   */
  rail?: boolean;
  /**
   * What the harness says agents are doing right now. When this is empty the
   * header falls back to the illustrative rotation, and says so when opened.
   */
  liveStatuses?: AgentStatus[];
  /** Who else is looking at this channel. Rendered beside the status line. */
  presence?: ReactNode;
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [railOpen, setRailOpen] = useState(false);
  // The pinned context is reference material, so it stays shut until asked
  // for. At `lg` it is a column in the panel and the choice is remembered in
  // the browser; below `lg` it is a drawer that closes with the route.
  const [railShown, setRailShown] = useLocalState(RAIL_KEY, false, parseShown);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activityIndex, setActivityIndex] = useState(0);

  // Two different things, so two different components. One agent's handoff is
  // a sentence; a roster of them working at once is a board, and squeezing the
  // second into the shape of the first is what limited the header before.
  const live = (liveStatuses?.length ?? 0) > 0;
  const activity = ACTIVITY_STATES[activityIndex];

  // Cmd/Ctrl-K opens search from anywhere, the way Slack and Notion do.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close both drawers whenever the route's subject changes.
  useEffect(() => {
    setSidebarOpen(false);
    setRailOpen(false);
  }, [activeChannelId]);

  // Only runs while there is nothing real to show.
  useEffect(() => {
    if (live) return;
    const timer = window.setInterval(() => {
      setActivityIndex((i) => (i + 1) % ACTIVITY_STATES.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [live]);

  const overlayOpen = sidebarOpen || railOpen;

  return (
    <div className="relative flex h-screen w-full overflow-hidden bg-canvas lg:bg-sidebar">
      {overlayOpen && (
        <button
          aria-label="Close panel"
          onClick={() => {
            setSidebarOpen(false);
            setRailOpen(false);
          }}
          className="fixed inset-0 z-30 bg-scrim lg:hidden"
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-40 transition-transform duration-200 motion-reduce:transition-none lg:static lg:z-auto lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar
          activeChannelId={activeChannelId}
          onNavigate={() => setSidebarOpen(false)}
          onSearch={() => {
            setSidebarOpen(false);
            setSearchOpen(true);
          }}
        />
      </div>

      {/* The work sits in one inset panel on the shell's tone, the way Linear
          frames it: a hairline edge, 8px in from the window. The context rail
          is a column inside the same panel. Phones get it edge to edge. */}
      <div className="flex min-w-0 flex-1 bg-canvas lg:my-2 lg:mr-2 lg:overflow-hidden lg:rounded-[10px] lg:border lg:border-line">
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-11 shrink-0 items-center gap-2 border-b border-line px-3 lg:px-5">
          <button
            aria-label="Open channels"
            onClick={() => setSidebarOpen(true)}
            className="aff flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-ink-3 hover:text-ink lg:hidden"
          >
            <MenuIcon />
          </button>

          <div className="min-w-0 flex-1">{header}</div>

          {/* Last thing to earn space: the channel name has to stay readable
              before the room does. */}
          {presence && <div className="hidden shrink-0 lg:flex">{presence}</div>}

          <div className="hidden shrink-0 md:flex">
            {live ? (
              <AgentActivityBar statuses={liveStatuses ?? []} />
            ) : (
              <LeadHandoffIndicator label={activity.label} details={activity.details} variant="line" />
            )}
          </div>

          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            data-tip="Search ⌘K"
            className="aff tip tip-down flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-ink-3 hover:text-ink sm:h-7 sm:w-7"
          >
            <SearchIcon />
          </button>

          {rail && (
            <button
              type="button"
              aria-label="Pinned repo context"
              aria-pressed={railShown}
              data-tip="Pinned context"
              onClick={() => {
                if (window.matchMedia("(min-width: 1024px)").matches) setRailShown(!railShown);
                else setRailOpen(true);
              }}
              className="aff tip tip-down tip-end relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-ink-3 hover:text-ink sm:h-7 sm:w-7"
            >
              <PanelRightIcon />
              {/* The agent put a file on the table: say so while the panel is shut. */}
              {(citedDocs?.length ?? 0) > 0 && !railShown && (
                <span aria-hidden="true" className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-ink" />
              )}
            </button>
          )}
        </header>

        {children}
      </main>

      {rail && (
        <div
          className={`fixed inset-y-0 right-0 z-40 transition-transform duration-200 motion-reduce:transition-none lg:static lg:z-auto lg:translate-x-0 ${
            railOpen ? "translate-x-0" : "translate-x-full"
          } ${railShown ? "" : "lg:hidden"}`}
        >
          <ContextRail
            docs={contextDocs ?? []}
            citedDocs={citedDocs}
            channelId={activeChannelId ?? undefined}
            loading={loadingContext ?? false}
            onClose={() => {
              setRailOpen(false);
              setRailShown(false);
            }}
          />
        </div>
      )}

      </div>

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
