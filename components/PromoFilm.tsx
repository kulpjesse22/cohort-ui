"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CrewFigure, type CrewState } from "./CrewFigure";
import { CohortMark } from "./Brand";
import type { AgentId } from "@/lib/agents";

/**
 * The promo film: about fifty seconds, silent, captioned. Cohort's own crew on
 * flat colour, with cards from the product popping in. Nine beats, from the
 * storyboard of 2026-12-04.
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
export const FILM_SECONDS = 52;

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

function Fig({ id, state = "idle", h, x, bottom = -18, style }: { id: AgentId; state?: CrewState; h: number; x: number; bottom?: number; style?: CSSProperties }) {
  return (
    <div style={{ position: "absolute", left: x - (h * 0.706) / 2, bottom, ...style }}>
      <CrewFigure agentId={id} size={h} crop={false} state={state} />
    </div>
  );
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

/** A scene is a layer. `wipe` slides it in over the last one; without it the layer fades. */
function Scene({ t, from, to, bg, wipe = true, children }: { t: number; from: number; to: number; bg: string; wipe?: boolean; children: ReactNode }) {
  if (t < from || t > to + 0.7) return null;
  const u = inOut((t - from) / 0.55);
  const style: CSSProperties = wipe && from > 0 ? { transform: `translateX(${(1 - u) * 100}%)` } : { opacity: from > 0 ? up(t, from, 0.35) : 1 };
  return <div style={{ position: "absolute", inset: 0, background: bg, overflow: "hidden", ...style }}>{children}</div>;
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

function Film({ t }: { t: number }) {
  const bounce = (at: number) => -12 * Math.sin(Math.PI * clamp((t - at) / 0.32));
  return (
    <>
      {/* 1 · An agent will always say it's done. */}
      <Scene t={t} from={0} to={5} bg={C.teal}>
        <Fig id="julius" state="happy" h={480} x={560} style={{ transform: `translateY(${bounce(0.9) + bounce(1.9) + bounce(2.9)}px)` }} />
        {[0.9, 1.9, 2.9].map((at, i) => (
          <div key={i} style={{ position: "absolute", left: 800, top: 140 + i * 72, ...pop(t, at) }}>
            <span style={{ background: "#fff", borderRadius: 13, padding: "10px 20px", fontSize: 29, fontWeight: 510, boxShadow: "0 6px 18px rgba(20,20,30,.12)", color: C.ink }}>✓ Done</span>
          </div>
        ))}
        <Caption t={t} from={0.5} to={3.45}>“Done!”</Caption>
        <Caption t={t} from={3.6} to={5.4}>An agent will always say it’s done.</Caption>
      </Scene>

      {/* 2 · Who checked? */}
      <Scene t={t} from={5} to={9} bg={C.ink} wipe={false}>
        <Fig id="julius" state="blocked" h={480} x={560} style={{ opacity: 0.94 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 64, textAlign: "center", color: "#fff", fontSize: 84, fontWeight: 590, letterSpacing: "-0.035em", ...slide(t, 5.9, 0, 14, 0.5) }}>
          Who checked?
        </div>
      </Scene>

      {/* 3 · The lead asks before anyone builds. */}
      <Scene t={t} from={9} to={16} bg={C.violet}>
        <Fig id="claudia" h={480} x={330} />
        <Card x={590} y={140} w={600} style={slide(t, 10.0, 40, 0)}>
          <div style={{ fontSize: 21 }}>
            <b style={{ fontWeight: 590 }}>Claudia</b> <span style={{ color: C.grey }}>· Lead</span>
          </div>
          <div style={{ fontSize: 31, lineHeight: 1.3, marginTop: 8, letterSpacing: "-0.02em" }}>Before I assign anything: which one did you mean?</div>
          <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
            {["Read it live", "Snapshot it"].map((label, i) => {
              const chosen = i === 0 && t >= 13.2;
              return (
                <span key={label} style={{ background: chosen ? C.ink : "#f0f0f3", color: chosen ? "#fff" : C.ink, borderRadius: 11, padding: "9px 16px", fontSize: 22, fontWeight: 510 }}>
                  {label}
                </span>
              );
            })}
          </div>
        </Card>
        <Pointer t={t} path={[[11.9, 1120, 640], [13.0, 686, 322]]} press={13.1} />
        <Caption t={t} from={9.8} to={15.5}>The lead asks before anyone builds.</Caption>
      </Scene>

      {/* 4 · Two builders, one task each. */}
      {t >= 16 && t <= 23.7 && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W / 2, height: H, background: C.sky, overflow: "hidden", transform: `translateX(${(inOut((t - 16) / 0.55) - 1) * 100}%)` }}>
            <Fig id="augustus" state="working" h={430} x={320} />
          </div>
          <div style={{ position: "absolute", left: W / 2, top: 0, width: W / 2, height: H, background: C.teal, overflow: "hidden", transform: `translateX(${(1 - inOut((t - 16) / 0.55)) * 100}%)` }}>
            <Fig id="julius" state="working" h={430} x={320} />
          </div>
          {[
            { x: 60, title: "Data layer", who: "Augustus" },
            { x: 860, title: "The thread", who: "Julius" },
          ].map((c, i) => {
            const working = t >= 18.4 + i * 0.35;
            return (
              <Card key={c.title} x={c.x} y={44} w={360} style={{ padding: "18px 22px", ...slide(t, 16.9 + i * 0.2, 0, -18) }}>
                <div style={{ fontSize: 27, fontWeight: 590, letterSpacing: "-0.02em" }}>{c.title}</div>
                <div style={{ ...meta, fontSize: 20 }}>{working ? `Working · ${c.who}` : "Queued"}</div>
                <div style={{ marginTop: 12, height: 6, borderRadius: 3, background: "#ececf0", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${clamp((t - 18.6 - i * 0.35) / 3.6) * 100}%`, background: C.ink, borderRadius: 3 }} />
                </div>
              </Card>
            );
          })}
          <Caption t={t} from={16.8} to={22.6}>Two builders, one task each.</Caption>
        </div>
      )}

      {/* 5 · A different agent reviews the work. */}
      <Scene t={t} from={23} to={30} bg={C.amber}>
        <Fig id="athena" state="reviewing" h={480} x={330} />
        <Card x={590} y={150} w={600} style={pop(t, 24.3)}>
          <div style={{ fontSize: 29, letterSpacing: "-0.02em" }}>
            <b style={{ fontWeight: 590 }}>Revise</b> <span style={{ color: C.grey }}>· back with Augustus</span>
          </div>
          {["The status line outlives its agent", "Grey it before it drops"].map((fix, i) => (
            <div key={fix} style={{ display: "flex", gap: 14, fontSize: 23, color: "#4a4a54", marginTop: i ? 10 : 16, ...slide(t, 25.3 + i, 14, 0, 0.35) }}>
              <span style={{ color: C.grey, fontVariantNumeric: "tabular-nums" }}>{i + 1}</span>
              {fix}
            </div>
          ))}
        </Card>
        <Caption t={t} from={23.8} to={29.5}>A different agent reviews the work.</Caption>
      </Scene>

      {/* 6 · Then it waits for you. */}
      <Scene t={t} from={30} to={37} bg={C.butter}>
        <Card x={260} y={196} w={760} style={{ padding: "30px 36px", ...pop(t, 30.6) }}>
          <div style={{ fontSize: 36, fontWeight: 590, letterSpacing: "-0.025em" }}>Stop a status line outliving its agent</div>
          <div style={{ ...meta, fontSize: 23 }}>{t >= 33.3 ? "Approved by you · Done" : "Augustus → You · +8 −3 · Waiting for your review"}</div>
          <div style={{ marginTop: 24, display: "flex", gap: 14 }}>
            <span style={{ background: t >= 33.3 ? "#0a7d5a" : C.ink, color: "#fff", borderRadius: 12, padding: "12px 22px", fontSize: 24, fontWeight: 510 }}>
              {t >= 33.3 ? "✓ Approved" : "✓ Approve"}
            </span>
            <span style={{ background: "#f0f0f3", color: "#4a4a54", borderRadius: 12, padding: "12px 22px", fontSize: 24, opacity: t >= 33.3 ? 0.4 : 1 }}>Request changes</span>
          </div>
        </Card>
        <Pointer t={t} path={[[31.9, 1100, 650], [33.1, 372, 372]]} press={33.2} />
        <Caption t={t} from={30.8} to={36.5}>Then it waits for you.</Caption>
      </Scene>

      {/* 7 · Clean reviews earn more trust. */}
      {/* Stays under the columns of the next beat until they have all risen. */}
      <Scene t={t} from={37} to={44} bg={C.teal}>
        <Fig id="julius" state="happy" h={480} x={330} />
        <div style={{ position: "absolute", left: 590, top: 140, width: 600, ...slide(t, 37.9, 0, 12) }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 23, color: C.ink, fontWeight: 510 }}>
            <span>Rank</span>
            <span>{t >= 39.2 ? "Mid" : "Junior"}</span>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ flex: 1, height: 9, borderRadius: 5, background: "rgba(27,27,31,.16)", overflow: "hidden" }}>
                <div style={{ height: "100%", borderRadius: 5, background: C.ink, width: i === 0 ? "100%" : i === 1 ? `${inOut((t - 38.6) / 0.7) * 100}%` : "0%" }} />
              </div>
            ))}
          </div>
        </div>
        <Card x={590} y={236} w={600} style={pop(t, 39.7)}>
          <div style={{ color: C.grey, fontSize: 21 }}>Promotion</div>
          <div style={{ fontSize: 44, fontWeight: 590, letterSpacing: "-0.025em", marginTop: 2 }}>Promoted to Mid</div>
          <div style={{ ...meta, fontSize: 21 }}>3 shipped · 2 of 3 reviews passed · 1 lesson logged</div>
        </Card>
        <Caption t={t} from={37.8} to={42.5}>Clean reviews earn more trust.</Caption>
      </Scene>

      {/* 8 · The team. */}
      {t >= 43 && t <= 49.7 && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          {(
            [
              ["claudia", C.violet, "happy"],
              ["augustus", C.sky, "idle"],
              ["julius", C.teal, "idle"],
              ["athena", C.amber, "idle"],
              ["hephaestus", C.rose, "idle"],
            ] as [AgentId, string, CrewState][]
          ).map(([id, bg, state], i) => (
            <div key={id} style={{ position: "absolute", left: i * 256, top: 0, width: 256, height: H, background: bg, transform: `translateY(${(1 - inOut((t - 43.1 - i * 0.22) / 0.55)) * 100}%)` }}>
              <Fig id={id} state={state} h={352} x={128} bottom={-10} />
            </div>
          ))}
          <Caption t={t} from={44.9} to={48.7}>Direct the team. Trust the handoff.</Caption>
        </div>
      )}

      {/* 9 · End card. */}
      {t >= 49 && (
        <div style={{ position: "absolute", inset: 0, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", opacity: up(t, 49, 0.4) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, color: C.ink, opacity: up(t, 49.4, 0.5), transform: `scale(${0.96 + 0.04 * up(t, 49.4, 0.6)})` }}>
            <CohortMark className="h-[92px] w-[92px]" />
            <span style={{ fontSize: 92, fontWeight: 590, letterSpacing: "-0.035em" }}>Cohort</span>
          </div>
        </div>
      )}
    </>
  );
}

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
          background: C.teal,
          fontFeatureSettings: '"cv01", "ss03"',
        }}
      >
        <Film t={t} />
      </div>
    </main>
  );
}
