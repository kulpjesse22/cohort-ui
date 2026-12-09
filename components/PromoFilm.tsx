"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FilmActor, hops, track, typing, walk, type Pose } from "./FilmActor";
import { CohortMark } from "./Brand";
import type { AgentId } from "@/lib/agents";

/**
 * The promo film: about fifty seconds, silent, captioned. Cohort's own crew on
 * flat colour, with cards from the product popping in. Nine beats, from the
 * storyboard of 2026-12-04. Second cut: the crew act (FilmActor is a puppet,
 * and each beat is a small scene between them), and each cut between beats is
 * its own kind of wipe.
 *
 * Everything on screen is a function of one clock, `t` in seconds, so a frame
 * is the same every time it is drawn: no CSS transitions, no timers. The crew
 * keep their own idle motion (blink, breath), which is theirs.
 *
 *   /film            plays on load
 *   /film?hold=1     waits for window.__filmStart() (the recorder calls it)
 *   /film?t=12.5     holds one moment, for checking a frame
 *
 * The stage is 1280x720 and scales to the window.
 */

const W = 1280;
const H = 720;
export const FILM_SECONDS = 55;

const C = {
  teal: "#8adbcd",
  violet: "#bdaaf7",
  sky: "#86c8f3",
  amber: "#f6c56f",
  rose: "#f49dab",
  butter: "#f8e391",
  ink: "#1b1b1f",
  grey: "#6a6a75",
};

const clamp = (u: number) => Math.max(0, Math.min(1, u));
const out = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
const inOut = (u: number) => {
  const x = clamp(u);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
/** 0 before `at`, easing to 1 over `d` seconds. */
const up = (t: number, at: number, d = 0.4) => out((t - at) / d);
/** A pop: fades and grows in with a little overshoot. */
function pop(t: number, at: number, d = 0.38): CSSProperties {
  const u = clamp((t - at) / d);
  const back = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
  return { opacity: clamp(u * 2.4), transform: `scale(${0.86 + 0.14 * back})` };
}
/** Slides in from `dx`,`dy` px while fading. */
function slide(t: number, at: number, dx = 0, dy = 16, d = 0.45): CSSProperties {
  const u = up(t, at, d);
  return { opacity: u, transform: `translate(${(1 - u) * dx}px, ${(1 - u) * dy}px)` };
}

function Card({ x, y, w, style, children }: { x: number; y: number; w: number; style?: CSSProperties; children: ReactNode }) {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        background: "#fff",
        borderRadius: 18,
        padding: "20px 24px",
        boxShadow: "0 14px 40px rgba(20,20,30,.16)",
        color: C.ink,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Caption({ t, from, to, children }: { t: number; from: number; to: number; children: ReactNode }) {
  const o = Math.min(up(t, from, 0.25), 1 - up(t, to, 0.25));
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, display: "flex", justifyContent: "center", opacity: o }}>
      <span style={{ background: "rgba(20,20,24,.88)", color: "#fff", fontSize: 30, fontWeight: 510, padding: "10px 20px", borderRadius: 12, letterSpacing: "-0.015em" }}>
        {children}
      </span>
    </div>
  );
}

/** The pointer: where it is at each moment, eased between stops, with a press. */
function Pointer({ t, path, press }: { t: number; path: [number, number, number][]; press: number }) {
  if (t < path[0][0] || t > path[path.length - 1][0] + 1.6) return null;
  let x = path[0][1];
  let y = path[0][2];
  for (let i = 0; i < path.length - 1; i++) {
    const [a, ax, ay] = path[i];
    const [b, bx, by] = path[i + 1];
    if (t >= a) {
      const u = inOut((t - a) / (b - a));
      x = ax + (bx - ax) * u;
      y = ay + (by - ay) * u;
    }
  }
  const p = t >= press && t < press + 0.18 ? 0.74 : 1;
  const o = Math.min(up(t, path[0][0], 0.2), 1 - up(t, path[path.length - 1][0] + 1.2, 0.3));
  return (
    <div
      style={{
        position: "absolute",
        left: x - 16,
        top: y - 16,
        width: 32,
        height: 32,
        borderRadius: 999,
        background: "rgba(20,20,20,.3)",
        boxShadow: "0 0 0 2px rgba(255,255,255,.85), 0 3px 10px rgba(0,0,0,.25)",
        transform: `scale(${p})`,
        opacity: o,
      }}
    />
  );
}

const meta: CSSProperties = { color: C.grey, fontSize: 18, marginTop: 6 };

/* The beats. One number each, so a retime is one edit. */
const B2 = 5.6; // the lights drop
const B3 = 9.6; // Claudia
const B4 = 16.8; // two builders
const B5 = 24.2; // the review
const B6 = 32; // it waits for you
const B7 = 38.8; // the promotion
const B8 = 45; // the team
const B9 = 51.4; // end card

function Bubble({ t, from, to, x, y, children }: { t: number; from: number; to: number; x: number; y: number; children: ReactNode }) {
  if (t < from || t > to + 0.2) return null;
  const gone = clamp((t - to) / 0.18);
  return (
    <div style={{ position: "absolute", left: x, top: y, ...pop(t, from, 0.3), opacity: 1 - gone }}>
      <span style={{ background: "#fff", color: C.ink, borderRadius: 16, padding: "10px 18px", fontSize: 24, fontWeight: 510, boxShadow: "0 8px 22px rgba(20,20,30,.14)", whiteSpace: "nowrap" }}>{children}</span>
    </div>
  );
}

/** A burst of dots in the crew's colours, out from one point. */
function Burst({ t, at, x, y }: { t: number; at: number; x: number; y: number }) {
  const u = (t - at) / 0.9;
  if (u < 0 || u > 1) return null;
  const hues = [C.violet, C.sky, C.teal, C.amber, C.rose, "#ffffff"];
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + 0.3;
        const r = out(u) * (90 + (i % 3) * 46);
        return (
          <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * r - 7, top: y + Math.sin(a) * r * 0.8 - 7 + 60 * u * u, width: 14, height: 14, borderRadius: i % 2 ? 4 : 999, background: hues[i % hues.length], opacity: 1 - u * u, transform: `rotate(${u * 220 + i * 40}deg)` }} />
        );
      })}
    </>
  );
}

function Laptop({ t, at, x }: { t: number; at: number; x: number }) {
  const u = up(t, at, 0.4);
  return (
    <div style={{ position: "absolute", left: x - 105, bottom: -8 - (1 - u) * 190, width: 210, height: 150, borderRadius: 16, background: "#26262c", boxShadow: "0 -2px 0 rgba(255,255,255,.08) inset" }}>
      <div style={{ position: "absolute", left: "50%", top: 52, width: 22, height: 22, marginLeft: -11, borderRadius: 999, background: "rgba(255,255,255,.22)" }} />
    </div>
  );
}

function Film({ t }: { t: number }) {
  /* ---- 1 and 2: Julius says it is done, then the lights drop -------------- */
  let julius1 = track(t, [
    [0, { x: -170, mouth: 0.8, happy: 1 }],
    [0.85, { x: 520 }],
    [0.95, { armR: 0, open: 0 }], [1.1, { armR: 155, open: 0.7 }], [1.6, { armR: 155, open: 0.7 }], [1.85, { armR: 20, open: 0 }],
    [1.95, { armR: 20 }], [2.1, { armR: 155, open: 0.7 }], [2.6, { armR: 155, open: 0.7 }], [2.85, { armR: 20, open: 0 }],
    [2.95, { armR: 20, armL: 0 }], [3.1, { armR: 155, armL: 155, open: 0.9 }],
    [5.5, { armR: 155, armL: 155, open: 0.9, happy: 1, mouth: 0.8, shock: 0, browUp: 0 }],
    [5.75, { armR: 0, armL: 0, open: 0, happy: 0, mouth: 0.1, shock: 0.9, browUp: 1, lookX: 0 }],
    [6.3, { lookX: -1.7, shock: 0.5 }],
    [6.9, { lookX: 1.7, sweat: 0, brow: 0 }],
    [7.4, { lookX: 0, sweat: 1, brow: -0.9, mouth: -0.5, shock: 0.2, armL: 0, armR: 0, tilt: 0 }],
    [7.9, { armL: 40, armR: 40, tilt: 7, nod: 0, lid: 0 }],
    [8.5, { armL: 0, armR: 0, tilt: 0, nod: 1.8, mouth: -0.8, lid: 0.35, browUp: 0 }],
  ]);
  julius1 = hops(walk(julius1, t, 0, 0.85, 4), t, [1.05, 2.05, 3.05, 3.9]);
  const spot = 1500 - 1170 * inOut((t - B2) / 0.8);

  /* ---- 3: Claudia asks; Julius can't wait ------------------------------- */
  let claudia3 = track(t, [
    [B3, { x: 270, mouth: 0.2, lid: 0.12 }],
    [B3 + 0.8, { x: 410 }],
    [10.7, { armR: 0, cock: 0 }], [11.0, { armR: 150, cock: 1 }], [11.9, { armR: 150 }], [12.3, { armR: 0 }],
    [12.5, { lookX: 0, lid: 0.12, tilt: 0 }], [12.8, { lookX: -1.7, lid: 0.42, tilt: -4 }],
    [13.6, { lookX: -1.7, lid: 0.42, tilt: -4, cock: 1 }], [14.0, { lookX: 0.5, lid: 0.12, tilt: 0, cock: 0 }],
    [14.75, { nod: 0, mouth: 0.2 }], [14.95, { nod: 1.9, mouth: 0.75 }], [15.2, { nod: 0 }], [15.4, { nod: 1.4 }], [15.65, { nod: 0, mouth: 0.75 }],
  ]);
  claudia3 = walk(claudia3, t, B3, B3 + 0.8, 3);
  let julius3 = track(t, [
    [11.9, { x: -150, lean: 13, mouth: 0.9, open: 0.6, happy: 1, armR: 140 }],
    [12.45, { x: 64 }],
    [12.95, { happy: 1, open: 0.6, shock: 0, sweat: 0, brow: 0, mouth: 0.9, armR: 140 }],
    [13.1, { happy: 0, open: 0, shock: 0.85, mouth: 0 }],
    [13.55, { armR: 14, sweat: 1, mouth: -0.35, brow: -0.8, shock: 0.2, x: 64 }],
    [14.1, { x: -160 }],
  ]);
  if (t > 12.3 && t < 12.95) julius3 = { ...julius3, armR: julius3.armR + 15 * Math.sin(t * 15) };

  /* ---- 4: two builders, and a race nobody announced ----------------------- */
  const doneJ = 21.4;
  const doneA = 22.8;
  let augustus4 = track(t, [
    [B4 + 0.3, { x: 320, y: 560, brow: 0.7, lid: 0.28, mouth: 0 }],
    [B4 + 0.75, { y: 0, squash: 0 }], [B4 + 0.85, { squash: 0.17 }], [B4 + 1.05, { squash: 0 }],
    [19.4, { lookX: 0 }], [19.6, { lookX: 1.7 }], [20.0, { lookX: 1.7 }], [20.2, { lookX: 0, brow: 0.7 }],
    [20.6, { lookX: 0 }], [20.8, { lookX: 1.7, brow: 1 }], [21.1, { lookX: 0, shock: 0 }],
    [doneJ, { lookX: 0, shock: 0, steam: 0, mouth: 0, open: 0 }], [doneJ + 0.2, { lookX: 1.7, shock: 0.7 }],
    [doneJ + 0.6, { lookX: 0.4, shock: 0, steam: 1, brow: 1.25, mouth: -0.8, open: 0.4, lid: 0.2 }],
    [doneA - 0.1, { steam: 1, brow: 1.25, mouth: -0.8, open: 0.4, lid: 0.2, nod: 0 }],
    [doneA + 0.25, { steam: 0, brow: -0.2, mouth: 0.6, open: 0, lid: 1, nod: 1.8, lookX: 0 }],
    [doneA + 0.9, { lid: 1, nod: 1.8 }], [doneA + 1.15, { lid: 0, nod: 0, mouth: 0.5 }],
  ]);
  augustus4 = typing(augustus4, t, 18.2, doneA, t > doneJ ? 24 : 15);
  if (t > doneJ + 0.5 && t < doneA) augustus4 = { ...augustus4, x: augustus4.x + 3 * Math.sin(t * 40) };
  let julius4 = track(t, [
    [B4 + 0.45, { x: 320, y: 560, mouth: 0.7 }],
    [B4 + 0.9, { y: 0, squash: 0 }], [B4 + 1.0, { squash: 0.17 }], [B4 + 1.2, { squash: 0 }],
    [doneJ - 0.05, { armL: 0, armR: 0, happy: 0, open: 0, lookX: 0, lid: 0, cock: 0, mouth: 0.7 }],
    [doneJ + 0.12, { armL: 155, armR: 155, happy: 1, open: 0.9, mouth: 0.9 }],
    [doneJ + 0.75, { armL: 155, armR: 155, happy: 1, open: 0.9 }],
    [doneJ + 1.0, { armL: 0, armR: 0, happy: 0, open: 0, lookX: -1.7, lid: 0.4, cock: 1, mouth: 0.85, tilt: -6 }],
    [doneA + 0.2, { lookX: -1.7, lid: 0.4, cock: 1, tilt: -6, armR: 0 }],
    [doneA + 0.5, { lid: 0, cock: 0, tilt: 0, armR: 150, mouth: 0.8 }],
  ]);
  julius4 = hops(typing(julius4, t, 18.2, doneJ - 0.05), t, [doneJ + 0.1]);
  if (t > 18.2 && t < doneJ) julius4 = { ...julius4, tilt: 4 * Math.sin(t * 3.2) };
  if (t > doneA + 0.5) julius4 = { ...julius4, armR: julius4.armR + 14 * Math.sin(t * 13) };
  const barJ = clamp((t - 18.6) / (doneJ - 18.6));
  const barA = t < 20.2 ? 0.42 * clamp((t - 18.6) / 1.6) : t < 21.2 ? 0.42 + 0.06 * clamp((t - 20.2) / 1) : 0.48 + 0.52 * clamp((t - 21.2) / (doneA - 21.2));

  /* ---- 5: Athena reviews, and Augustus takes it ---------------------------- */
  const stamp = 27.6;
  let augustus5 = track(t, [
    [24.9, { x: -170, mouth: 0.8, browUp: 0.5, armR: 0 }],
    [25.9, { x: 290, armR: 62 }],
    [stamp, { armR: 62, mouth: 0.8, browUp: 0.5, shock: 0, open: 0, brow: 0, lookY: 0, nod: 0, lean: 0 }],
    [stamp + 0.14, { shock: 1, open: 0.55, mouth: 0, armR: 20, browUp: 1 }],
    [stamp + 0.65, { shock: 1, open: 0.55 }],
    [stamp + 1.0, { shock: 0, open: 0, brow: -1, browUp: 0, mouth: -0.9, lookY: 1.3, nod: 2.3, lean: -4, armR: 0, steam: 0, armL: 0 }],
    [29.1, { brow: -1, mouth: -0.9, nod: 2.3, lean: -4, steam: 0, armL: 0, armR: 0, lookY: 1.3, open: 0 }],
    [29.35, { brow: 1.25, mouth: -0.75, open: 0.4, nod: 0.4, lean: 0, steam: 1, armL: 42, armR: 42, lookY: 0 }],
    [30.0, { brow: 1.25, mouth: -0.75, open: 0.4, steam: 1, armL: 42, armR: 42 }],
    [30.3, { brow: 0.8, mouth: 0.15, open: 0, steam: 0, armL: 0, armR: 0, nod: 0 }],
    [30.5, { nod: 2 }], [30.72, { nod: 0, x: 290 }],
    [31.7, { x: -190 }],
  ]);
  augustus5 = walk(walk(augustus5, t, 24.9, 25.9, 4), t, 30.72, 31.7, 5);
  if (t > 29.35 && t < 30.0) augustus5 = { ...augustus5, x: augustus5.x + 5 * Math.sin(t * 46) };
  const athena5 = track(t, [
    [B5, { x: 880, mouth: 0.1, lid: 0.15 }],
    [25.9, { lean: 0, lookX: 0, lookY: 0, lid: 0.15, cock: 0 }],
    [26.3, { lean: 7, lookX: 1.5, lookY: -0.7, lid: 0.45, cock: 1 }],
    [26.6, { armR: 0 }], [26.9, { armR: 163 }], [27.15, { armR: 163 }], [27.4, { armR: 0 }],
    [stamp + 0.1, { lean: 7, lookX: 1.5, lookY: -0.7, lid: 0.45, cock: 1 }],
    [stamp + 0.5, { lean: 0, lookX: 1.3, lookY: 0.2, lid: 0.2, cock: 0, armL: 0, armR: 0 }],
    [29.5, { armL: 0, armR: 0, tilt: 0 }], [29.75, { armL: 32, armR: 32, tilt: 5 }], [30.1, { armL: 0, armR: 0, tilt: 0, mouth: 0.1, nod: 0 }],
    [30.75, { mouth: 0.55, nod: 0 }], [30.95, { nod: 1.5 }], [31.2, { nod: 0, lookX: 1.5 }],
  ]);

  /* ---- 6: it waits for you ------------------------------------------------ */
  const press = 35.6;
  const pointer6: [number, number, number][] = [[33.6, 1150, 660], [34.6, 590, 372], [35.0, 590, 372], [35.5, 372, 372]];
  let augustus6 = track(t, [
    [32.9, { x: -180, sweat: 0.8, mouth: -0.2, brow: -0.6, armL: -22, armR: -22, lookX: 1.3, lookY: -0.5 }],
    [33.5, { x: 120 }],
    [34.5, { shock: 0, sweat: 0.8 }], [34.7, { shock: 1, sweat: 1, mouth: -0.4, open: 0.3 }], [35.4, { shock: 1, open: 0.3 }],
    [press, { shock: 1, happy: 0, armL: -22, armR: -22, open: 0.3, mouth: -0.4, sweat: 1, brow: -0.6 }],
    [press + 0.15, { shock: 0, happy: 1, armL: 155, armR: 155, open: 0.9, mouth: 0.9, sweat: 0, brow: 0 }],
    [37.6, { happy: 1, armL: 155, armR: 155, lookX: 1.3 }], [37.9, { armL: 30, armR: 30 }],
  ]);
  augustus6 = hops(augustus6, t, [press + 0.2, press + 0.75, press + 1.3], 60);
  const athena6 = track(t, [
    [33.1, { x: 1470, lid: 0.2, mouth: 0.1, lookX: 1.3, lookY: -0.5 }],
    [33.7, { x: 1165 }],
    [34.6, { cock: 0 }], [34.8, { cock: 1 }], [35.4, { cock: 1 }],
    [press, { mouth: 0.1, nod: 0, cock: 1, armR: 0 }],
    [press + 0.25, { mouth: 0.65, cock: 0 }], [press + 0.45, { nod: 1.6 }], [press + 0.7, { nod: 0 }],
    [36.6, { armR: 0 }], [36.9, { armR: 163 }], [37.15, { armR: 163 }], [37.4, { armR: 0, mouth: 0.65 }],
  ]);

  /* ---- 7: the promotion, and a high five ---------------------------------- */
  const card7 = 40.9;
  const five = 43.25;
  let julius7 = track(t, [
    [B7, { x: 450, mouth: 0.2, browUp: 0.5, lookX: 1.5, lookY: -1 }],
    [card7, { shock: 0, open: 0, happy: 0, armL: 0, armR: 0, mouth: 0.2, lookX: 1.5, lookY: -1 }],
    [card7 + 0.15, { shock: 0.95, open: 0.55, mouth: 0.1 }],
    [card7 + 0.55, { shock: 0.95, open: 0.55 }],
    [card7 + 0.7, { shock: 0, happy: 1, open: 0.9, mouth: 0.9, armL: 155, armR: 155, lookX: 0, lookY: 0, blush: 0.4 }],
    [42.6, { armL: 155, armR: 155, blush: 0.8 }], [42.85, { armL: 0, armR: 0 }],
    [five - 0.2, { armL: 0 }], [five, { armL: 150 }], [five + 0.5, { armL: 150 }], [five + 0.8, { armL: 0, happy: 1 }],
  ]);
  julius7 = hops(julius7, t, [card7 + 0.72, card7 + 1.25, five + 0.02], 56);
  let claudia7 = track(t, [
    [42.2, { x: -180, mouth: 0.6 }],
    [43.0, { x: 158 }],
    [five - 0.2, { armR: 0, happy: 0 }], [five, { armR: 150, happy: 1, mouth: 0.9 }], [five + 0.5, { armR: 150, happy: 1 }],
    [five + 0.8, { armR: 0, happy: 0, mouth: 0.7 }],
    [44.2, { nod: 0 }], [44.4, { nod: 1.6 }], [44.6, { nod: 0 }],
  ]);
  claudia7 = hops(walk(claudia7, t, 42.2, 43.0, 4), t, [five + 0.02], 56);

  /* ---- 8: the team, each in character ------------------------------------- */
  const land = (i: number) => B8 + 0.65 + i * 0.22;
  const together = 48.0;
  const team: [AgentId, string, Pose][] = [
    ["claudia", C.violet, hops(track(t, [[land(0), { mouth: 0.6, armR: 0 }], [land(0) + 0.3, { armR: 150 }], [land(0) + 1.5, { armR: 150 }], [land(0) + 1.8, { armR: 0, nod: 0 }], [together - 0.1, { nod: 0 }], [together + 0.12, { nod: 1.6 }], [together + 0.35, { nod: 0 }]]), t, [together], 34)],
    ["augustus", C.sky, hops(track(t, [[land(1), { brow: 0.7, mouth: 0.8, armR: 0, open: 0 }], [land(1) + 0.25, { armR: 165, open: 0.45 }], [land(1) + 1.2, { armR: 165, open: 0.45 }], [land(1) + 1.5, { armR: 0, open: 0 }]]), t, [land(1) + 0.25, together], 44)],
    ["julius", C.teal, hops(track(t, [[land(2), { happy: 1, mouth: 0.9, open: 0.8, armL: 0, armR: 0 }], [land(2) + 0.2, { armL: 155, armR: 155 }], [land(2) + 1.6, { armL: 155, armR: 155 }], [land(2) + 1.9, { armL: 20, armR: 20 }]]), t, [land(2) + 0.2, land(2) + 0.75, together], 52)],
    ["athena", C.amber, hops(track(t, [[land(3), { mouth: 0.15, lid: 0.2, cock: 0, armR: 0 }], [land(3) + 0.3, { cock: 1 }], [land(3) + 0.5, { armR: 163 }], [land(3) + 0.8, { armR: 163 }], [land(3) + 1.05, { armR: 0 }], [land(3) + 1.4, { mouth: 0.6, cock: 0 }]]), t, [together], 26)],
    ["hephaestus", C.rose, hops(track(t, [[land(4), { happy: 1, mouth: 1, open: 0.9, armL: 36, armR: 36 }]]), t, [land(4) + 0.3, land(4) + 0.8, land(4) + 1.3, together], 30)],
  ];

  const seen = (from: number, to: number) => t >= from && t <= to;

  return (
    <>
      {/* 1 and 2 share a layer: the same Julius, and then a spotlight on him. */}
      {seen(0, B3 + 0.9) && (
        <div style={{ position: "absolute", inset: 0, background: floor(C.teal), overflow: "hidden", transform: `translateX(${-26 * inOut((t - B3) / 0.75)}%)` }}>
          <FilmActor id="julius" pose={julius1} t={t} seed={2} />
          {[1.15, 2.15, 3.15].map((at, i) => (
            <div key={i} style={{ position: "absolute", left: 780, top: 140 + i * 72, ...pop(t, at), opacity: t > B2 ? 1 - up(t, B2, 0.3) : pop(t, at).opacity }}>
              <span style={{ background: "#fff", borderRadius: 13, padding: "10px 20px", fontSize: 29, fontWeight: 510, boxShadow: "0 6px 18px rgba(20,20,30,.12)", color: C.ink }}>✓ Done</span>
            </div>
          ))}
          {t >= B2 && <div style={{ position: "absolute", left: 520 - spot, top: 470 - spot, width: spot * 2, height: spot * 2, borderRadius: "50%", boxShadow: `0 0 0 2600px ${C.ink}` }} />}
          <div style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center", color: "#fff", fontSize: 84, fontWeight: 590, letterSpacing: "-0.035em", ...slide(t, 6.6, 0, 14, 0.5) }}>Who checked?</div>
          <Caption t={t} from={0.9} to={3.6}>“Done!”</Caption>
          <Caption t={t} from={3.75} to={5.45}>An agent will always say it’s done.</Caption>
        </div>
      )}

      {/* 3 · pushed in from the right, Claudia with it */}
      {seen(B3, B4 + 0.8) && (
        <div style={{ position: "absolute", inset: 0, background: floor(C.violet), overflow: "hidden", transform: `translateX(${(1 - inOut((t - B3) / 0.75)) * 100}%)` }}>
          <FilmActor id="julius" pose={julius3} t={t} h={370} seed={2} />
          <Bubble t={t} from={12.5} to={13.05} x={96} y={214}>I can start now!</Bubble>
          <FilmActor id="claudia" pose={claudia3} t={t} seed={0} />
          <Card x={650} y={140} w={560} style={slide(t, 10.6, 40, 0)}>
            <div style={{ fontSize: 21 }}>
              <b style={{ fontWeight: 590 }}>Claudia</b> <span style={{ color: C.grey }}>· Lead</span>
            </div>
            <div style={{ fontSize: 31, lineHeight: 1.3, marginTop: 8, letterSpacing: "-0.02em" }}>Before I assign anything: which one did you mean?</div>
            <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
              {["Read it live", "Snapshot it"].map((label, i) => {
                const chosen = i === 0 && t >= 14.7;
                return (
                  <span key={label} style={{ background: chosen ? C.ink : "#f0f0f3", color: chosen ? "#fff" : C.ink, borderRadius: 11, padding: "9px 16px", fontSize: 22, fontWeight: 510 }}>
                    {label}
                  </span>
                );
              })}
            </div>
          </Card>
          <Pointer t={t} path={[[13.7, 1120, 640], [14.55, 742, 318]]} press={14.65} />
          <Caption t={t} from={10.7} to={16.4}>The lead asks before anyone builds.</Caption>
        </div>
      )}

      {/* 4 · two halves, one from above and one from below; they drop in */}
      {seen(B4, B5 + 1.0) && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W / 2, height: H, background: floor(C.sky), overflow: "hidden", transform: `translateY(${(inOut((t - B4) / 0.6) - 1) * 100}%)` }}>
            <FilmActor id="augustus" pose={augustus4} t={t} h={420} seed={1} />
            <Laptop t={t} at={B4 + 1.1} x={320} />
          </div>
          <div style={{ position: "absolute", left: W / 2, top: 0, width: W / 2, height: H, background: floor(C.teal), overflow: "hidden", transform: `translateY(${(1 - inOut((t - B4) / 0.6)) * 100}%)` }}>
            <FilmActor id="julius" pose={julius4} t={t} h={420} seed={2} />
            <Laptop t={t} at={B4 + 1.25} x={320} />
          </div>
          {[
            { x: 60, title: "Data layer", who: "Augustus", bar: barA, done: doneA },
            { x: 860, title: "The thread", who: "Julius", bar: barJ, done: doneJ },
          ].map((c, i) => (
            <Card key={c.title} x={c.x} y={44} w={360} style={{ padding: "18px 22px", ...slide(t, B4 + 0.9 + i * 0.2, 0, -18) }}>
              <div style={{ fontSize: 27, fontWeight: 590, letterSpacing: "-0.02em" }}>{c.title}</div>
              <div style={{ ...meta, fontSize: 20 }}>{t >= c.done ? `✓ Done · ${c.who}` : t >= 18.4 ? `Working · ${c.who}` : "Queued"}</div>
              <div style={{ marginTop: 12, height: 6, borderRadius: 3, background: "#ececf0", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${c.bar * 100}%`, background: t >= c.done ? "#0a7d5a" : C.ink, borderRadius: 3 }} />
              </div>
            </Card>
          ))}
          <Caption t={t} from={B4 + 1.0} to={23.8}>Two builders, one task each.</Caption>
        </div>
      )}

      {/* 5 · opens like an iris, on Athena */}
      {seen(B5, B6 + 1.0) && (
        <div style={{ position: "absolute", inset: 0, background: floor(C.amber), overflow: "hidden", clipPath: `circle(${1500 * inOut((t - B5) / 0.85)}px at 880px 330px)` }}>
          <FilmActor id="augustus" pose={augustus5} t={t} flip={t > 30.72} seed={1} />
          <FilmActor id="athena" pose={athena5} t={t} flip seed={3} />
          <Card x={385} y={56} w={500} style={{ ...pop(t, 25.5), padding: "18px 24px" }}>
            <div style={{ fontSize: 26, letterSpacing: "-0.02em" }}>
              <b style={{ fontWeight: 590 }}>Data layer</b> <span style={{ color: C.grey }}>· Augustus → Athena</span>
            </div>
            {["The status line outlives its agent", "Grey it before it drops"].map((fix, i) => (
              <div key={fix} style={{ display: "flex", gap: 14, fontSize: 22, color: "#4a4a54", marginTop: i ? 8 : 12, ...slide(t, 28.3 + i * 0.6, 14, 0, 0.35) }}>
                <span style={{ color: C.grey, fontVariantNumeric: "tabular-nums" }}>{i + 1}</span>
                {fix}
              </div>
            ))}
            {t >= stamp && (
              <div style={{ position: "absolute", right: -26, top: -24, ...pop(t, stamp, 0.26) }}>
                <div style={{ transform: "rotate(7deg)", background: C.ink, color: "#fff", borderRadius: 12, padding: "8px 18px", fontSize: 26, fontWeight: 590, boxShadow: "0 8px 20px rgba(20,20,30,.22)" }}>↩ Revise</div>
              </div>
            )}
          </Card>
          <Caption t={t} from={25.2} to={31.5}>A different agent reviews the work.</Caption>
        </div>
      )}

      {/* 6 · a slanted wipe; both of them watch the pointer */}
      {seen(B6, B7 + 1.0) && (
        <div style={{ position: "absolute", inset: 0, background: floor(C.butter), overflow: "hidden", clipPath: `polygon(0 0, ${128 * inOut((t - B6) / 0.8)}% 0, ${128 * inOut((t - B6) / 0.8) - 24}% 100%, 0 100%)` }}>
          <FilmActor id="augustus" pose={augustus6} t={t} h={400} seed={1} />
          <FilmActor id="athena" pose={athena6} t={t} h={400} flip seed={3} />
          <Card x={260} y={196} w={760} style={{ padding: "30px 36px", ...pop(t, B6 + 0.7) }}>
            <div style={{ fontSize: 36, fontWeight: 590, letterSpacing: "-0.025em" }}>Stop a status line outliving its agent</div>
            <div style={{ ...meta, fontSize: 23 }}>{t >= press ? "Approved by you · Done" : "Augustus → You · +8 −3 · Waiting for your review"}</div>
            <div style={{ marginTop: 24, display: "flex", gap: 14 }}>
              <span style={{ background: t >= press ? "#0a7d5a" : C.ink, color: "#fff", borderRadius: 12, padding: "12px 22px", fontSize: 24, fontWeight: 510 }}>{t >= press ? "✓ Approved" : "✓ Approve"}</span>
              <span style={{ background: "#f0f0f3", color: "#4a4a54", borderRadius: 12, padding: "12px 22px", fontSize: 24, opacity: t >= press ? 0.4 : 1 }}>Request changes</span>
            </div>
          </Card>
          <Burst t={t} at={press + 0.05} x={372} y={372} />
          <Pointer t={t} path={pointer6} press={press} />
          <Caption t={t} from={B6 + 0.9} to={38.4}>Then it waits for you.</Caption>
        </div>
      )}

      {/* 7 · opens like blinds */}
      {seen(B7, B8 + 1.6) && (() => {
        const p = 100 * inOut((t - B7) / 0.75);
        const blinds: CSSProperties = p < 100 ? { WebkitMaskImage: `linear-gradient(to right, #000 ${p}%, transparent ${p}%)`, WebkitMaskSize: "12.5% 100%", maskImage: `linear-gradient(to right, #000 ${p}%, transparent ${p}%)`, maskSize: "12.5% 100%" } : {};
        return (
          <div style={{ position: "absolute", inset: 0, background: floor(C.teal), overflow: "hidden", ...blinds }}>
            <div style={{ position: "absolute", left: 640, top: 60, width: 560, ...slide(t, B7 + 0.6, 0, 12) }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 23, color: C.ink, fontWeight: 510 }}>
                <span>Rank</span>
                <span>{t >= 40.5 ? "Mid" : "Junior"}</span>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} style={{ flex: 1, height: 9, borderRadius: 5, background: "rgba(27,27,31,.16)", overflow: "hidden" }}>
                    <div style={{ height: "100%", borderRadius: 5, background: C.ink, width: i === 0 ? "100%" : i === 1 ? `${inOut((t - 39.8) / 0.7) * 100}%` : "0%" }} />
                  </div>
                ))}
              </div>
            </div>
            <Card x={640} y={128} w={560} style={pop(t, card7)}>
              <div style={{ color: C.grey, fontSize: 21 }}>Promotion</div>
              <div style={{ fontSize: 44, fontWeight: 590, letterSpacing: "-0.025em", marginTop: 2 }}>Promoted to Mid</div>
              <div style={{ ...meta, fontSize: 21 }}>3 shipped · 2 of 3 reviews passed · 1 lesson logged</div>
            </Card>
            <FilmActor id="julius" pose={julius7} t={t} seed={2} />
            <FilmActor id="claudia" pose={claudia7} t={t} seed={0} />
            <Burst t={t} at={five} x={304} y={400} />
            <Caption t={t} from={B7 + 0.8} to={44.6}>Clean reviews earn more trust.</Caption>
          </div>
        );
      })()}

      {/* 8 · five columns rise, and each lands in character */}
      {seen(B8, B9 + 0.9) && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          {team.map(([id, bg, pose], i) => (
            <div key={id} style={{ position: "absolute", left: i * 256, top: 0, width: 256, height: H, background: floor(bg), transform: `translateY(${(1 - inOut((t - B8 - 0.1 - i * 0.22) / 0.55)) * 100}%)` }}>
              <FilmActor id={id} pose={{ ...pose, x: 128 }} t={t} h={330} ground={30} seed={i} />
            </div>
          ))}
          <Caption t={t} from={47.2} to={51}>Direct the team. Trust the handoff.</Caption>
        </div>
      )}

      {/* 9 · white opens from the middle */}
      {t >= B9 && (
        <div style={{ position: "absolute", inset: 0, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", clipPath: `circle(${900 * inOut((t - B9) / 0.7)}px at 640px 360px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, color: C.ink, opacity: up(t, B9 + 0.45, 0.5), transform: `scale(${0.94 + 0.06 * up(t, B9 + 0.45, 0.6)})` }}>
            <CohortMark className="h-[92px] w-[92px]" />
            <span style={{ fontSize: 92, fontWeight: 590, letterSpacing: "-0.035em" }}>Cohort</span>
          </div>
        </div>
      )}
    </>
  );
}

/** A scene's colour with a floor at its foot, behind the figures: a faint line where it meets the wall, a little darker toward the front. */
const floor = (c: string) => `linear-gradient(to top, rgba(30,22,40,.1) 0, rgba(30,22,40,.045) 77px, rgba(30,22,40,.09) 77px, rgba(30,22,40,.09) 78px, transparent 78px), ${c}`;

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><filter id='g' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' seed='7' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .2 0 0 0 0 .16 0 0 0 0 .24 0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>",
)}")`;

export function PromoFilm() {
  const [t, setT] = useState(0);
  const [scale, setScale] = useState(1);
  const raf = useRef(0);

  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / W, window.innerHeight / H));
    fit();
    window.addEventListener("resize", fit);

    const q = new URLSearchParams(window.location.search);
    const held = q.get("t");
    let t0 = 0;
    const tick = (now: number) => {
      setT(Math.min(FILM_SECONDS, (now - t0) / 1000));
      if (now - t0 < FILM_SECONDS * 1000) raf.current = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(raf.current);
      t0 = performance.now();
      raf.current = requestAnimationFrame(tick);
    };
    (window as unknown as { __filmStart: () => void }).__filmStart = start;
    if (held !== null) setT(Number(held) || 0);
    else if (!q.has("hold")) start();

    return () => {
      window.removeEventListener("resize", fit);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <main style={{ position: "fixed", inset: 0, background: "#000", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: W,
          height: H,
          marginLeft: -W / 2,
          marginTop: -H / 2,
          transform: `scale(${scale})`,
          overflow: "hidden",
          background: floor(C.teal),
          fontFeatureSettings: '"cv01", "ss03"',
        }}
      >
        <Film t={t} />
        {/* the grain of printed paper over the flat colour */}
        <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: GRAIN, backgroundSize: "320px 320px", mixBlendMode: "multiply", opacity: 0.5, pointerEvents: "none" }} />
      </div>
    </main>
  );
}
