"use client";

import type { CSSProperties } from "react";
import { AGENTS, type AgentId } from "@/lib/agents";
import { BROWS, EYE_FINE, EYE_LOW, MARKS, NOSE, BACKS, HAIR, HEADSHAPE, SLEEVE_L, SLEEVE_R, TORSO } from "./CrewFigure";

/**
 * The crew as puppets, for the film. The same drawing as CrewFigure (same
 * hair, same colours, same proportions), but every joint is a number: arms,
 * brows, lids, mouth, head, a lean and a hop. A pose is a plain object, so a
 * performance is poses tweened on the film's one clock.
 *
 * No stand: in the app the figures are machines on a base; here they are
 * people on their feet, with a shadow under them.
 */

export type Pose = {
  /** Stage position of the feet's centre, px, and height off the ground, px. */
  x: number;
  y: number;
  /** Whole-body lean in degrees, about the feet. */
  lean: number;
  /** 0..0.3: squashed down and wider, for a landing or a wind-up. */
  squash: number;
  /** Head tilt in degrees, and a nod in drawing units (down is positive). */
  tilt: number;
  nod: number;
  lookX: number;
  lookY: number;
  /** 0 open, 0.45 a squint, 1 shut. */
  lid: number;
  /** Above 0 the inner ends drop (cross); below 0 they rise (worried). */
  brow: number;
  browUp: number;
  /** One brow cocked: the sceptic. */
  cock: number;
  /** -1 a frown, 0 flat, 1 a smile. `open` opens it. */
  mouth: number;
  open: number;
  /** Above 0.5 the eyes are happy arcs. */
  happy: number;
  /** 0..1: pupils shrink and the brows jump. */
  shock: number;
  /** Arms, degrees out from hanging. 150 is a hand in the air; below 0 crosses the body. */
  armL: number;
  armR: number;
  sweat: number;
  /** The anger mark. */
  steam: number;
  blush: number;
  /** Opacity. */
  o: number;
};

export const REST: Pose = {
  x: 0, y: 0, lean: 0, squash: 0, tilt: 0, nod: 0, lookX: 0, lookY: 0, lid: 0, brow: 0, browUp: 0, cock: 0,
  mouth: 0.35, open: 0, happy: 0, shock: 0, armL: 0, armR: 0, sweat: 0, steam: 0, blush: 0, o: 1,
};

const ease = (u: number) => {
  const x = Math.max(0, Math.min(1, u));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/**
 * A performance: keys are [time, the values reached at that time]. Each value
 * tweens from the last key that set it to the next one that does, so to hold
 * a value and then move it, set it twice.
 */
export function track(t: number, keys: [number, Partial<Pose>][]): Pose {
  const pose = { ...REST };
  for (const prop of Object.keys(REST) as (keyof Pose)[]) {
    let a: [number, number] | null = null;
    let b: [number, number] | null = null;
    for (const [time, values] of keys) {
      const v = values[prop];
      if (v === undefined) continue;
      if (time <= t) a = [time, v];
      else {
        b = [time, v];
        break;
      }
    }
    if (a && b) pose[prop] = a[1] + (b[1] - a[1]) * ease((t - a[0]) / (b[0] - a[0]));
    else if (a) pose[prop] = a[1];
    else if (b) pose[prop] = b[1];
  }
  return pose;
}

/** A hop at each of `times`: up `height` px and back in `d` seconds, with a squash either side. */
export function hops(pose: Pose, t: number, times: number[], height = 46, d = 0.36): Pose {
  let y = pose.y;
  let squash = pose.squash;
  for (const at of times) {
    const u = (t - at) / d;
    if (u > -0.35 && u < 0) squash += 0.1 * Math.sin(Math.PI * (u + 0.35) / 0.35);
    if (u >= 0 && u <= 1) y += height * Math.sin(Math.PI * u);
    if (u > 1 && u < 1.4) squash += 0.12 * Math.sin(Math.PI * (u - 1) / 0.4);
  }
  return { ...pose, y, squash };
}

/** Steps while walking between `a` and `b` seconds: a small bounce and sway. */
export function walk(pose: Pose, t: number, a: number, b: number, steps = 5): Pose {
  if (t <= a || t >= b) return pose;
  const u = (t - a) / (b - a);
  return { ...pose, y: pose.y + 9 * Math.abs(Math.sin(Math.PI * steps * u)), lean: pose.lean + 2.4 * Math.sin(Math.PI * steps * u) };
}

/** Hands on a keyboard between `a` and `b`: arms in, tapping in turn, head down a little. */
export function typing(pose: Pose, t: number, a: number, b: number, speed = 15): Pose {
  if (t < a || t > b) return pose;
  const k = Math.min(1, (t - a) / 0.3, (b - t) / 0.3);
  return {
    ...pose,
    armL: pose.armL + k * (-34 + 7 * Math.sin(t * speed)),
    armR: pose.armR + k * (-34 + 7 * Math.sin(t * speed + Math.PI)),
    nod: pose.nod + k * (0.9 + 0.35 * Math.sin(t * speed * 0.5)),
  };
}

const LASH = "#2a2230";
const MOUTH = "#6e3328";

function Eye({ cx, pose, shut }: { cx: number; pose: Pose; shut: number }) {
  if (pose.happy > 0.5) return <path d={`M${cx - 3.4} 27.4q3.4-3.8 6.8 0`} stroke={LASH} strokeWidth="1.7" fill="none" strokeLinecap="round" />;
  if (shut > 0.96) return <path d={`M${cx - 3.4} 25.4q3.4 3 6.8 0`} stroke={LASH} strokeWidth="1.7" fill="none" strokeLinecap="round" />;
  const s = 1 - 0.3 * pose.shock;
  return (
    <g>
      {/* the whole eye moves a little with a look: there is no white for a pupil to cross */}
      <g transform={`translate(${cx + pose.lookX * 0.9} ${26 + pose.lookY * 0.9}) scale(${s}) translate(${-cx} -26)`}>
        <ellipse className="iris1" cx={cx} cy="26" rx="2.7" ry="3.5" />
        <circle className="shine" cx={cx - 0.9 + pose.lookX * 0.25} cy={24.5 + pose.lookY * 0.25} r="0.9" />
        {EYE_LOW(cx)}
      </g>
      <g transform={`translate(${pose.lookX * 0.9} ${shut * 8.8 - pose.shock * 1.2 + pose.lookY * 0.9})`}>
        <ellipse className="skin" cx={cx} cy="17.2" rx="4.4" ry="4.9" />
      </g>
      {/* the lid's fold stays where it is while the lid comes down */}
      <g opacity={1 - shut} transform={`translate(${pose.lookX * 0.9} ${pose.lookY * 0.9 - pose.shock * 1.2})`}>{EYE_FINE(cx)}</g>
    </g>
  );
}

function Mouth({ pose }: { pose: Pose }) {
  const m = pose.mouth;
  const w = 1.7 + 0.9 * Math.abs(m) + 0.7 * pose.open;
  if (pose.open > 0.08) {
    const up = m < -0.15;
    const depth = (1.1 + 3.6 * pose.open) * (up ? -1 : 1);
    return <path d={`M${24 - w} ${up ? 34.4 : 31.8}q${w} ${depth} ${2 * w} 0z`} fill={MOUTH} stroke={MOUTH} strokeWidth="0.8" strokeLinejoin="round" />;
  }
  return <path d={`M${24 - w} ${32.6 - 0.5 * m + (m < 0 ? 0.9 : 0)}q${w} ${1.9 * m} ${2 * w} 0`} stroke={MOUTH} strokeWidth="1.5" fill="none" strokeLinecap="round" />;
}

export function FilmActor({
  id,
  pose,
  t,
  h = 440,
  flip = false,
  ground = 26,
  seed = 0,
}: {
  id: AgentId;
  pose: Pose;
  /** The film's clock, for the blink and the breath. */
  t: number;
  /** Height in px, head to feet. */
  h?: number;
  /** Faces the other way. */
  flip?: boolean;
  /** Where the feet stand, px up from the bottom of the stage. */
  ground?: number;
  seed?: number;
}) {
  if (pose.o <= 0.01) return null;
  const agent = AGENTS[id];
  const w = h * (48 / 68);
  const blink = pose.happy > 0.5 ? 0 : (t + seed * 1.37) % (3.3 + seed * 0.53) < 0.12 ? 1 : 0;
  const shut = Math.max(pose.lid, blink);
  const breath = 1 + 0.012 * Math.sin(t * 2.1 + seed);
  const browY = -1.5 * pose.browUp - 2 * pose.shock;
  const drip = (t * 5 + seed) % 3;
  const box: CSSProperties = { position: "absolute", left: pose.x - w / 2, bottom: ground, width: w, height: h, opacity: pose.o };

  return (
    <div style={box}>
      {/* the shadow stays on the ground while the figure hops */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: -h * 0.012,
          width: w * 0.62,
          height: h * 0.05,
          marginLeft: -(w * 0.31),
          borderRadius: "50%",
          background: "rgba(20,20,30,.14)",
          transform: `scale(${1 - Math.min(0.5, pose.y / 260)})`,
        }}
      />
      <svg
        className={`crew crew-fine fig-${agent.color} who-${id}`}
        data-state="idle"
        data-rank={agent.rank}
        width={w}
        height={h}
        viewBox="0 0 48 68"
        style={{ position: "absolute", left: 0, bottom: pose.y, overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}
        aria-hidden="true"
      >
        <g transform={`translate(24 65) rotate(${pose.lean}) scale(${1 + pose.squash * 0.6} ${1 - pose.squash}) translate(-24 -65)`}>
          <g transform={`translate(24 56) scale(1 ${breath}) translate(-24 -56)`}>
            {/* a figure turned to face the other way is mirrored; its kimono is not, or it would close right over left */}
            <g transform={flip ? "translate(48 0) scale(-1 1)" : undefined}>{TORSO}</g>
            <g transform={`rotate(${pose.armL} 13.5 42.4)`}>{SLEEVE_L}</g>
            <g transform={`rotate(${-pose.armR} 34.5 42.4)`}>{SLEEVE_R}</g>
          </g>
          <g transform={`translate(0 ${pose.nod}) rotate(${pose.tilt} 24 38.5)`}>
            {BACKS[id]}
            {HEADSHAPE}
            <ellipse cx="12.8" cy="30.4" rx="2.6" ry="1.7" fill="#e8785f" opacity={Math.min(0.6, pose.blush)} />
            <ellipse cx="35.2" cy="30.4" rx="2.6" ry="1.7" fill="#e8785f" opacity={Math.min(0.6, pose.blush)} />
            <Eye cx={17.4} pose={pose} shut={shut} />
            <Eye cx={30.6} pose={pose} shut={shut} />
            {NOSE}
            <Mouth pose={pose} />
            {MARKS[id]}
            {HAIR[id]}
            {/* brows over the hair, so a fringe never hides the mood */}
            <path d={BROWS[id].l} className="browc" stroke={LASH} strokeWidth={BROWS[id].w + 0.2} fill="none" strokeLinecap="round" transform={`translate(0 ${browY}) rotate(${pose.brow * 17} 17.3 17.8)`} />
            <path d={BROWS[id].r} className="browc" stroke={LASH} strokeWidth={BROWS[id].w + 0.2} fill="none" strokeLinecap="round" transform={`translate(0 ${browY - 2.3 * pose.cock}) rotate(${-pose.brow * 17 - 9 * pose.cock} 30.7 17.8)`} />
            {pose.sweat > 0.02 && (
              <path fill="#8ecff5" opacity={0.9 * pose.sweat} transform={`translate(0 ${drip})`} d="M39.8 10.4c1.7 2.2 2.8 3.6 2.8 4.9a2.8 2.8 0 1 1-5.6 0c0-1.3 1.1-2.7 2.8-4.9z" />
            )}
            {pose.steam > 0.02 && (
              <g opacity={pose.steam} transform={`translate(41 5) scale(${1.15 + 0.2 * Math.sin(t * 13)})`} stroke="#e5484d" strokeWidth="1.5" fill="none" strokeLinecap="round">
                <path d="M-2.8-1q1.8.2 1.8-1.9M1-2.9q.2 1.9 2 1.9M2.9 1q-1.9 0-1.9 1.9M-1 2.9q0-1.9-1.9-1.9" />
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
}
