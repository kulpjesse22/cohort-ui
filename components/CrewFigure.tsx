import { AGENTS, type AgentId } from "@/lib/agents";

/**
 * The crew, second drawing (2026-12-08). One chassis for the whole cohort, as
 * before: hair silhouette, hue and rank pips are what differ, so five
 * teammates cost one SVG rather than five assets.
 *
 * The first drawing was a Nendoroid in anime shorthand: sparkling irises, a
 * blush, a zig-zag fringe, sausage arms, and Tailwind's stock 600s for hue. A
 * reviewer put it plainly: not good enough. This one is closer to a kokeshi,
 * the turned-wood doll: a round head, a bell of a kimono, a face of very few
 * marks. The rules it is drawn by:
 *
 *   - Every edge is one clean curve. No zig-zags, no wisps.
 *   - The eye is one ink shape with a single light. No white, no coloured
 *     iris, no lashes, no blush at rest.
 *   - Ink (one colour) draws lashes, brows and glasses; cream draws trim,
 *     bands and pips. Nothing else has a line.
 *   - Brows sit over the hair, so every teammate can frown, fringe or not.
 *   - Each teammate has their own skin tone and one thing only they wear:
 *     a bun, a headband, a cowlick, glasses, a visor and beard.
 *
 * Three things still carry meaning and nothing else does:
 *
 *   shape  = identity   — the hair is the only per-agent geometry
 *   eyes   = state      — a skin-coloured lid rides down over one eye object
 *   pips   = rank       — one mid, two senior, three principal, on the sleeve
 *
 * Colour is the machine's power, not decoration. It bleeds in over three
 * quarters of a second when a box wakes and drains when it dies; the stand
 * light dies before the warmth does. An asleep figure is a machine that is
 * off, which is why it goes grey rather than merely dimming.
 *
 * Figures do NOT theme-switch. A real avatar is a picture, and pictures do not
 * change colour when the UI does — so the hue comes from the `fig-*` tokens,
 * which are defined once and never redefined for dark mode.
 */

export type CrewState =
  | "asleep"
  | "booting"
  | "idle"
  | "working"
  | "blocked"
  | "reviewing"
  | "happy";

/**
 * Full body is 48x68. The crop is the head alone through a 43x43 window:
 * no shoulders, no stand, nothing behind it. The head is the round shape, so
 * an avatar needs no tile or ring to hold it.
 */
const FULL_VIEWBOX = "0 0 48 68";
const CROP_VIEWBOX = "2.5 -3.2 43 43";
const FULL_ASPECT = 0.706;

function Eye({ cx }: { cx: number }) {
  return (
    <g className="eye">
      <g className="eopen">
        <g className="iris">
          <ellipse className="iris1" cx={cx} cy="26" rx="2.7" ry="3.5" />
          <circle className="shine" cx={cx - 0.9} cy="24.5" r="0.9" />
        </g>
        {/* the lid is one object riding down over the whole eye, not a redraw */}
        <g className="lid">
          <ellipse className="skin" cx={cx} cy="17.2" rx="4.4" ry="4.9" />
        </g>
      </g>
      <path className="eshut e-sleep lash" d={`M${cx - 3.4} 25.4q3.4 3 6.8 0`} />
      <path className="eshut e-happy lash" d={`M${cx - 3.4} 27.4q3.4-3.8 6.8 0`} />
    </g>
  );
}

/** The kimono's bell, its collar and sash. Shared with the film's puppet. */
export const TORSO = (
  <>
    <rect className="hd" x="17.4" y="60" width="6" height="5" rx="2.3" />
    <rect className="hd" x="24.6" y="60" width="6" height="5" rx="2.3" />
    <path
      className="hue"
      d="M24 37.2c-5.6 0-9.5 2.5-10.4 6.9l-2.1 13.2c-.3 2.1 1 3.5 3 3.5h19c2 0 3.3-1.4 3-3.5l-2.1-13.2c-.9-4.4-4.8-6.9-10.4-6.9z"
    />
    <path className="trim" d="M18.8 38.6 24 45.6l5.2-7" />
    <path className="hd" d="M12.5 49h23l.7 4.4H11.8z" />
    <path className="cord" d="M12.3 51.2h23.4" />
  </>
);

/** A sleeve that widens to its cuff, the hand below it, and the rank pips. */
export const SLEEVE_L = (
  <>
    <circle className="skin" cx="11.5" cy="57.1" r="2.4" />
    <path
      className="slv"
      d="M15.6 41.2c-2.8-.6-5.2.8-5.9 3.6l-2 8.9c-.3 1.4.6 2.5 2 2.5h4.3c1.3 0 2.2-.9 2.2-2.2z"
    />
    <rect className="pip p1" x="8.5" y="52.6" width="7.2" height="1.3" rx=".65" transform="rotate(-3 12 53)" />
    <rect className="pip p2" x="8.9" y="50.3" width="6.8" height="1.3" rx=".65" transform="rotate(-3 12 51)" />
    <rect className="pip p3" x="9.3" y="48" width="6.4" height="1.3" rx=".65" transform="rotate(-3 12 49)" />
  </>
);

export const SLEEVE_R = (
  <>
    <circle className="skin" cx="36.5" cy="57.1" r="2.4" />
    <path
      className="slv"
      d="M32.4 41.2c2.8-.6 5.2.8 5.9 3.6l2 8.9c.3 1.4-.6 2.5-2 2.5h-4.3c-1.3 0-2.2-.9-2.2-2.2z"
    />
  </>
);

/** Stand, feet, kimono, sleeves and rank pips. Identical for every teammate. */
function Body() {
  return (
    <>
      <ellipse className="stand" cx="24" cy="65.6" rx="13" ry="2.6" />
      <circle className="led" cx="24" cy="65.6" r="1.6" />
      <g className="body">
        {TORSO}
        {SLEEVE_L}
        {SLEEVE_R}
      </g>
    </>
  );
}

/** Eyes and mouth, and a blush that only shows when a teammate is pleased. */
function Face() {
  return (
    <>
      <ellipse className="blush" cx="12.8" cy="30.4" rx="2.6" ry="1.7" />
      <ellipse className="blush" cx="35.2" cy="30.4" rx="2.6" ry="1.7" />
      <g className="eyes">
        <Eye cx={17.4} />
        <Eye cx={30.6} />
      </g>
      <path className="mouth" d="M22.3 32.4q1.7 1.6 3.4 0" />
      <path className="mouth-o" d="M21.4 31.8q2.6 3.8 5.2 0z" />
    </>
  );
}

/** Drawn after the hair, so a fringe never hides the mood. */
function Brows() {
  return (
    <>
      <path className="brow bl" d="M14.6 18.4q2.8-1.5 5.4-.3" />
      <path className="brow br" d="M33.4 18.4q-2.8-1.5-5.4-.3" />
    </>
  );
}

/** Hair mass behind the head: long, for hair worn to the jaw or past it. */
export const BACK = (
  <path
    className="hd"
    d="M24 1.8C12.6 1.8 4.4 10.4 4.4 22.6c0 6 1.3 10.7 2.8 14 .6-4.8.4-10 1.5-13.5C10.8 15.9 16.3 12.4 24 12.4s13.2 3.5 15.3 10.7c1.1 3.5.9 8.7 1.5 13.5 1.5-3.3 2.8-8 2.8-14C43.6 10.4 35.4 1.8 24 1.8z"
  />
);

/** The same, cropped: it stops at the ear, so a short cut reads as short. */
const BACK_SHORT = (
  <path
    className="hd"
    d="M24 1.8C12.6 1.8 4.4 10.4 4.4 22.6c0 1.5.1 3 .3 4.3L7 25.4C8.4 17 15 12.4 24 12.4S39.6 17 41 25.4l2.3 1.5c.2-1.3.3-2.8.3-4.3C43.6 10.4 35.4 1.8 24 1.8z"
  />
);

export const BACKS: Record<AgentId, React.ReactNode> = {
  claudia: BACK,
  athena: BACK,
  augustus: BACK_SHORT,
  julius: BACK_SHORT,
  hephaestus: BACK_SHORT,
};

export const HEADSHAPE = (
  <>
    <circle className="skin" cx="24" cy="22" r="17.4" />
    <ellipse className="skin" cx="6.9" cy="24.4" rx="2" ry="2.7" />
    <ellipse className="skin" cx="41.1" cy="24.4" rx="2" ry="2.7" />
  </>
);

/* Anime shorthand, and the only two glyphs in the figure: a z when the machine
   is off, a sweat bead when the teammate is held and needs a call from you. */
const ZZZ = (
  <text className="zzz" x="38" y="10">
    z
  </text>
);

const SWEAT = (
  <path
    className="sweat"
    fill="#8ecff5"
    opacity=".9"
    d="M39.8 10.4c1.7 2.2 2.8 3.6 2.8 4.9a2.8 2.8 0 1 1-5.6 0c0-1.3 1.1-2.7 2.8-4.9z"
  />
);

function Head({ agentId, children }: { agentId: AgentId; children: React.ReactNode }) {
  return (
    <g className="head">
      {BACKS[agentId]}
      {HEADSHAPE}
      <Face />
      {children}
      <Brows />
      {ZZZ}
      {SWEAT}
    </g>
  );
}

/* ---- five silhouettes, one chassis ------------------------------------- */

export const HAIR: Record<AgentId, React.ReactNode> = {
  /* Claudia — planner. A bob cut to the jaw, one long sweep from a side part, and a bun. */
  claudia: (
    <>
      <circle className="hue" cx="24" cy="2" r="4.1" />
      <path
        className="hue"
        d="M5.8 24.6C5.2 11.4 13.4 2.2 24 2.2S42.8 11.4 42.2 24.6C42.3 27.4 41.8 30 40.6 32.2C39.6 29.4 39.2 25.6 39 21.8C38.4 16.4 35.4 12.4 30.6 10.2C26.4 13.8 16.6 16.2 8.6 16C9 21.6 8.5 27.6 7.4 32.2C6.2 30 5.7 27.4 5.8 24.6Z"
      />
      <path className="band tie" d="M20.7 4.7q3.3 1.3 6.6 0" />
    </>
  ),

  /* Hephaestus — the smith. A forge visor pushed up on the brow, and a full white beard. */
  hephaestus: (
    <>
      <path
        className="beard"
        d="M9.6 27.2C9.6 37 16 42.6 24 42.6S38.4 37 38.4 27.2C35.4 31.8 30 34.8 24 34.8S12.6 31.8 9.6 27.2Z"
      />
      <path
        className="hue"
        d="M5.8 24.6C5.2 11.4 13.4 2.2 24 2.2S42.8 11.4 42.2 24.6C41.9 22.6 41.5 20.8 41 19.2C35.6 16.6 29.8 15.6 24 15.6S12.4 16.6 7 19.2C6.5 20.8 6.1 22.6 5.8 24.6Z"
      />
      <g className="visor">
        <path className="hd" d="M6.2 14.2Q24 7.4 41.8 14.2L42.2 18.6Q24 12 5.8 18.6Z" />
        <path className="trim" opacity=".55" d="M12.4 13.5Q24 9.9 35.6 13.5" />
      </g>
    </>
  ),

  /* Augustus — builder. A short crop standing up at the crown, under a knotted hachimaki. */
  augustus: (
    <>
      <path className="hue tuft" d="M16.6 5 19.2.2l2.6 3.4L24.2-.8l2.4 4.4L29 .2l2.4 4.8z" />
      <path
        className="hue"
        d="M5.8 24.6C5.2 11.4 13.4 2.2 24 2.2S42.8 11.4 42.2 24.6C41.6 20.4 40.2 16.4 38 13.6C33.6 11.9 28.8 11.2 24 11.2S14.4 11.9 10 13.6C7.8 16.4 6.4 20.4 5.8 24.6Z"
      />
      <path className="band" d="M6.6 16.6Q24 10.4 41.4 16.6" />
      <path className="band tail" d="M42.8 15.6 47 12.6M43 17.6l3.8 2.6" />
      <circle className="pip knot" cx="41.7" cy="16.5" r="2.3" />
    </>
  ),

  /* Julius — the junior. A soft bowl fringe and one stubborn cowlick. */
  julius: (
    <>
      <path
        className="hue"
        d="M5.8 24.6C5.2 11.4 13.4 2.2 24 2.2S42.8 11.4 42.2 24.6C41.4 22 40.6 19.4 40.2 16.6C35.6 19.6 30 21 24 21S12.4 19.6 7.8 16.6C7.4 19.4 6.6 22 5.8 24.6Z"
      />
      <path className="ahoge hueline" strokeWidth="2.4" d="M23.4 2.8c.8-4 6.2-4.2 6.2-.2 0 2.8-3 3.4-4.4 1.6" />
    </>
  ),

  /* Athena — reviewer. Long hair parted in the centre, round glasses, a laurel at the temple. */
  athena: (
    <>
      <path
        className="hd"
        d="M5.2 24c-.7 6.6-.3 12 1.2 16 .9-4.4 1.1-9 1.3-13.4zM42.8 24c.7 6.6.3 12-1.2 16-.9-4.4-1.1-9-1.3-13.4z"
      />
      <path
        className="hue"
        d="M5.8 24.6C5.2 11.4 13.4 2.2 24 2.2S42.8 11.4 42.2 24.6C42.6 28.4 42 32.4 40.4 35.6C39.6 31 39.4 26.2 39.2 21.6C38.6 15 33 9.4 24.6 7.4L24 5.4L23.4 7.4C15 9.4 9.4 15 8.8 21.6C8.6 26.2 8.4 31 7.6 35.6C6 32.4 5.4 28.4 5.8 24.6Z"
      />
      <path className="leaf" d="M10.8 12.4c-2.7.2-4.7-1.2-5.5-3.7 2.7-.4 4.7 1 5.5 3.7zM13 9.4c-2-1.5-2.6-3.7-1.7-5.9 2.2 1.2 2.9 3.4 1.7 5.9z" />
      <g className="glasses">
        <circle className="glass" cx="17.4" cy="25.9" r="5.3" />
        <circle className="glass" cx="30.6" cy="25.9" r="5.3" />
        <path className="glass" d="M22.7 25.3h2.6M12.2 24.7 8.6 23.5M35.8 24.7l3.6-1.2" />
      </g>
    </>
  ),
};

/**
 * Staggered timings. Five figures blinking and glancing on the same clock read
 * as one animation played five times; the offsets are what make them read as
 * five separate people who happen to be in the same room.
 */
function rhythm(agentId: AgentId): React.CSSProperties {
  const n = Math.max(0, Object.keys(HAIR).indexOf(agentId));
  return {
    "--bd": `${(4.9 + n * 0.83).toFixed(2)}s`,
    "--gd": `${(9.5 + n * 1.7).toFixed(2)}s`,
    "--ad": `${(3.1 + n * 0.44).toFixed(2)}s`,
  } as React.CSSProperties;
}

export function CrewFigure({
  agentId,
  size = 36,
  state = "idle",
  crop = true,
  color,
}: {
  agentId: AgentId;
  /** Rendered height in px. Full-body width follows at 0.706 of it. */
  size?: number;
  state?: CrewState;
  /** The head alone, for avatars; false stands the whole figure on its base. */
  crop?: boolean;
  /** Overrides the roster colour — for live preview while one is being picked. */
  color?: string;
}) {
  const agent = AGENTS[agentId];
  const hue = color ?? agent.color;

  return (
    <svg
      className={`crew fig-${hue} who-${agentId}${crop ? " crew-crop" : ""}`}
      data-state={state}
      data-rank={agent.rank}
      style={rhythm(agentId)}
      width={crop ? size : Math.round(size * FULL_ASPECT)}
      height={size}
      viewBox={crop ? CROP_VIEWBOX : FULL_VIEWBOX}
      role="img"
      aria-label={`${agent.name}, ${state}`}
    >
      {!crop && <Body />}
      <Head agentId={agentId}>{HAIR[agentId]}</Head>
    </svg>
  );
}
