import { AGENTS, getParticipant, type ActorId, type AgentId } from "@/lib/agents";
import { CrewFigure, type CrewState } from "./CrewFigure";

/**
 * Rounded-square avatars. Agents get a bust crop of their crew figure on a
 * flat field of their own hue, so the roster reads as a team and each
 * teammate is a colour you can find across the screen; humans get initials
 * on a neutral tint.
 *
 * The crop is the same SVG the full-body figure uses, through a 46x46 window
 * — one asset, not two, which is why the hair silhouette still identifies a
 * teammate at 24px where a face never could.
 *
 * Agents carry a small corner dot. It is the honest counterpart to the
 * figure: these look like teammates, and the badge keeps it clear which ones
 * are agents — the same job Slack's "APP" tag does.
 */

const HUMAN_TINT = "bg-raised text-ink-2 ring-1 ring-inset ring-line-strong";

const RADIUS = { sm: "rounded-[6px]", md: "rounded-[8px]", lg: "rounded-[10px]" };
const BOX = { sm: "h-6 w-6", md: "h-9 w-9", lg: "h-11 w-11" };
const PX = { sm: 24, md: 36, lg: 44 };
const TEXT = { sm: "text-[9px]", md: "text-[10px]", lg: "text-xs" };

export type AvatarSize = "sm" | "md" | "lg";

export function Avatar({
  agentId,
  size = "md",
  badge = true,
  state = "idle",
}: {
  agentId: ActorId | "user";
  size?: AvatarSize;
  /** Corner dot marking an agent. Off in dense pickers. */
  badge?: boolean;
  /**
   * What the agent's machine is doing. Most surfaces have no live status and
   * leave this alone; the roster, which does, passes the real one.
   */
  state?: CrewState;
}) {
  const agent = AGENTS[agentId as AgentId];

  if (agent) {
    return (
      <span className="relative inline-flex shrink-0">
        <span
          className={`agent-${agent.color} agent-field overflow-hidden ${RADIUS[size]} ${BOX[size]}`}
          title={agent.name}
        >
          <CrewFigure agentId={agent.id} size={PX[size]} state={state} />
        </span>
        {badge && (
          <span
            aria-hidden="true"
            title="Agent"
            className={`absolute -bottom-0.5 -right-0.5 rounded-full bg-canvas ${
              size === "sm" ? "p-[1.5px]" : "p-[2px]"
            }`}
          >
            <span
              className={`block rounded-full bg-ink-4 ${
                size === "sm" ? "h-1.5 w-1.5" : "h-2 w-2"
              }`}
            />
          </span>
        )}
      </span>
    );
  }

  const initials =
    agentId === "user" ? "YOU" : (getParticipant(agentId)?.initials ?? "??");
  const label = agentId === "user" ? "You" : getParticipant(agentId)?.name;

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center font-medium ${RADIUS[size]} ${BOX[size]} ${TEXT[size]} ${HUMAN_TINT}`}
      title={label ?? undefined}
    >
      {initials}
    </span>
  );
}
