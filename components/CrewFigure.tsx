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
 *     bands and pips.
 *   - Fine marks (class `fine`) are the third weight, added the same day on
 *     Jesse's ask ("push hard on the details ... crease lines on face, other
 *     small details that make it feel more authentic"): an eyelid crease, a
 *     nose, the corners of a smile, an ear's fold, strands in the hair, and a
 *     kimono that is worn the way one is. They are drawn in a darker tone of
 *     the thing they sit on, never in ink, and only where the figure is big
 *     enough to hold them (`crew-fine`); a 20px avatar is the same clean
 *     shape as before.
 *   - The kimono closes left over right, as worn: from the front the collar
 *     reads as a "y". The other way round is how the dead are dressed.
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

/** The fold of the upper lid, and the soft line under the eye. Shared with the film's puppet. */
export const EYE_FINE = (cx: number) => (
  <>
    <path className="crease fine" d={`M${cx - 2.7} 22.5q2.7-1.9 5.4 0`} />
    <path className="crease faint fine" d={`M${cx - 1.7} 30.3q1.7.6 3.4 0`} />
  </>
);

/** Light coming back up into the eye from below: what makes an ink eye look wet, not flat. */
export const EYE_LOW = (cx: number) => <path className="eye-low fine" d={`M${cx - 1.6} 28q1.6 1.2 3.2 0`} />;

function Eye({ cx }: { cx: number }) {
  return (
    <g className="eye">
      <g className="eopen">
        <g className="iris">
          <ellipse className="iris1" cx={cx} cy="26" rx="2.7" ry="3.5" />
          <circle className="shine" cx={cx - 0.9} cy="24.5" r="0.9" />
          {EYE_LOW(cx)}
        </g>
        {/* the lid is one object riding down over the whole eye, not a redraw */}
        <g className="lid">
          <ellipse className="skin" cx={cx} cy="17.2" rx="4.4" ry="4.9" />
        </g>
        {EYE_FINE(cx)}
      </g>
      <path className="eshut e-sleep lash" d={`M${cx - 3.4} 25.4q3.4 3 6.8 0`} />
      <path className="eshut e-happy lash" d={`M${cx - 3.4} 27.4q3.4-3.8 6.8 0`} />
    </g>
  );
}

/* A pattern along the hem, one per teammate, each a real one with a meaning that suits the job. */
const row = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join("");
const wave = (x0: number, y: number, n: number) => `M${x0} ${y}` + "a1.5 1.5 0 0 1 3 0".repeat(n);
const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const HEMS: Record<AgentId, string> = {
  /* seigaiha, waves without end: the planner */
  claudia: wave(15, 59.7, 6) + wave(16.5, 58.3, 5),
  /* yagasuri, arrow feathers, which fly straight and do not come back: a builder */
  augustus: row(7, (i) => `M${14.9 + i * 2.8} 57.3l1.2 1 1.2-1M${14.9 + i * 2.8} 58.7l1.2 1 1.2-1M${16.1 + i * 2.8} 57.1v3`),
  /* mameshibori, bean dots, the everyday cloth: the junior */
  julius: row(7, (i) => ring(15.4 + i * 2.9, 59.5, 0.42)) + row(6, (i) => ring(16.85 + i * 2.9, 57.9, 0.42)),
  /* shippo, linked circles, the seven treasures: the reviewer */
  athena: row(7, (i) => ring(15.6 + i * 2.8, 58.7, 1.4)) + row(6, (i) => ring(17 + i * 2.8, 58.7, 1.4)),
  /* kikko, tortoiseshell, for long life: the old smith */
  hephaestus: row(7, (i) => `M${14.3 + i * 2.8} 58.7l.7-1.2h1.4l.7 1.2-.7 1.2h-1.4z`),
};

/** The kimono's bell, its collar and sash. Shared with the film's puppet. */
export const TORSO = (
  <>
    {/* zori and white tabi, the thong between the toes */}
    <rect className="sole" x="16.8" y="63.5" width="7.2" height="1.7" rx=".85" />
    <rect className="sole" x="24" y="63.5" width="7.2" height="1.7" rx=".85" />
    <rect className="tabi" x="17.4" y="59.6" width="6" height="4.6" rx="2.2" />
    <rect className="tabi" x="24.6" y="59.6" width="6" height="4.6" rx="2.2" />
    <path className="hanao fine" d="M17.9 61.4 20.4 63.5 22.9 61.4M25.1 61.4l2.5 2.1 2.5-2.1" />
    <path
      className="hue"
      d="M24 37.2c-5.6 0-9.5 2.5-10.4 6.9l-2.1 13.2c-.3 2.1 1 3.5 3 3.5h19c2 0 3.3-1.4 3-3.5l-2.1-13.2c-.9-4.4-4.8-6.9-10.4-6.9z"
    />
    {/* the head's shadow on the shoulders */}
    <ellipse className="cast" cx="24" cy="40.3" rx="7.2" ry="2.5" />
    {/* the under-robe and a little of the chest, in the opening of the collar */}
    <path className="juban" d="M20.2 39 24 45l3.8-6z" />
    <path className="skin" d="M21.5 39 24 42.9 26.5 39z" />
    {/* left over right: the long edge runs from the wearer's left shoulder to the sash */}
    <path className="trim" d="M18.6 38.4 23.9 46.6" />
    <path className="trim" d="M29.4 38.4 22.7 48.8" />
    <path className="hd" d="M12.5 49h23l.7 4.4H11.8z" />
    <path className="cord" d="M12.3 51.2h23.4" />
    <rect className="clasp fine" x="22.9" y="50.3" width="2.2" height="1.8" rx=".6" />
    {/* the wrap's edge below the sash, two folds, and a wave pattern at the hem */}
    <path className="fold fine" d="M21.8 53.6 20.8 60.5M15.5 54.3q-.7 2.9-.5 5.4M31.6 54.1q1 2.7 1 5.6" />
    {(Object.keys(HEMS) as AgentId[]).map((id) => (
      <path key={id} className={`pat pat-${id} fine`} d={HEMS[id]} />
    ))}
    <path className="obi-edge fine" d="M12.7 49.35h22.6M12.1 53.05h23.8" />
  </>
);

/** A sleeve that widens to its cuff, the hand below it, and the rank pips. */
export const SLEEVE_L = (
  <>
    <path
      className="slv"
      d="M15.6 41.2c-2.8-.6-5.2.8-5.9 3.6l-2 8.9c-.3 1.4.6 2.5 2 2.5h4.3c1.3 0 2.2-.9 2.2-2.2z"
    />
    {/* the cuff is open: the hand comes out of the dark inside it */}
    <ellipse className="slv-in" cx="11.8" cy="56.15" rx="2.7" ry=".8" />
    <circle className="skin" cx="11.6" cy="57.8" r="2.3" />
    <path className="fold fine" d="M14.9 43q-2.2 1-3.4 3.4" />
    <path className="cuff fine" d="M8.5 55.2h7.4" />
    <path className="crease fine" d="M10.6 58.4q1 .7 2 0" />
    <rect className="pip p1" x="8.5" y="52.6" width="7.2" height="1.3" rx=".65" transform="rotate(-3 12 53)" />
    <rect className="pip p2" x="8.9" y="50.3" width="6.8" height="1.3" rx=".65" transform="rotate(-3 12 51)" />
    <rect className="pip p3" x="9.3" y="48" width="6.4" height="1.3" rx=".65" transform="rotate(-3 12 49)" />
  </>
);

export const SLEEVE_R = (
  <>
    <path
      className="slv"
      d="M32.4 41.2c2.8-.6 5.2.8 5.9 3.6l2 8.9c.3 1.4-.6 2.5-2 2.5h-4.3c-1.3 0-2.2-.9-2.2-2.2z"
    />
    <ellipse className="slv-in" cx="36.2" cy="56.15" rx="2.7" ry=".8" />
    <circle className="skin" cx="36.4" cy="57.8" r="2.3" />
    <path className="fold fine" d="M33.1 43q2.2 1 3.4 3.4" />
    <path className="cuff fine" d="M32.1 55.2h7.4" />
    <path className="crease fine" d="M35.4 58.4q1 .7 2 0" />
    {/* the team's crest, one for all five */}
    <g className="mon fine">
      <circle cx="36.2" cy="50.4" r="1.55" />
      <circle className="dot" cx="36.2" cy="50.4" r=".55" />
    </g>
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
      {NOSE}
      <path className="mouth" d="M22.3 32.4q1.7 1.6 3.4 0" />
      <path className="mouth-o" d="M21.4 31.8q2.6 3.8 5.2 0z" />
    </>
  );
}

/** A nose, and the crease between lip and chin. Shared with the film's puppet. */
export const NOSE = (
  <>
    <path className="crease fine" d="M23.1 29.6q.9.9 1.8 0" />
    <path className="crease faint fine" d="M22.9 35.5q1.1.6 2.2 0" />
  </>
);

/** What a face has that the others do not. Drawn under the hair. */
export const MARKS: Record<AgentId, React.ReactNode> = {
  claudia: null,
  augustus: null,
  /* Julius — freckles. */
  julius: (
    <g className="freckle fine">
      <circle cx="13.2" cy="30.3" r=".42" />
      <circle cx="15" cy="31.2" r=".42" />
      <circle cx="11.9" cy="31.7" r=".42" />
      <circle cx="34.8" cy="30.3" r=".42" />
      <circle cx="33" cy="31.2" r=".42" />
      <circle cx="36.1" cy="31.7" r=".42" />
    </g>
  ),
  /* Athena — a mole below the glasses. */
  athena: <circle className="mole fine" cx="34.7" cy="32.3" r=".5" />,
  /* Hephaestus — the years: lines at the corners of the eyes, and under them. */
  hephaestus: (
    <path
      className="crease fine"
      d="M13.7 24.8l-1.3-.7M13.6 26.9l-1.4.5M34.3 24.8l1.3-.7M34.4 26.9l1.4.5M14.9 31.4q2.4 1.1 4.8.1M33.1 31.4q-2.4 1.1-4.8.1"
    />
  ),
};

/** A pair of brows per face: left, right, and how heavy. Shared with the film's puppet. */
export const BROWS: Record<AgentId, { l: string; r: string; w: number }> = {
  claudia: { l: "M14.3 18.7q3-2.1 6-.7", r: "M33.7 18.7q-3-2.1-6-.7", w: 1.35 },
  augustus: { l: "M14.1 18.3q3-1 6.1-.1", r: "M33.9 18.3q-3-1-6.1-.1", w: 2.3 },
  julius: { l: "M15.3 18q2.1-1.3 4.1-.4", r: "M32.7 18q-2.1-1.3-4.1-.4", w: 1.6 },
  athena: { l: "M14.6 18.1q2.8-1 5.6-.4", r: "M33.4 18.1q-2.8-1-5.6-.4", w: 1.4 },
  hephaestus: { l: "M13.9 18.7q3.1-2 6.3-.5", r: "M34.1 18.7q-3.1-2-6.3-.5", w: 2.6 },
};

/** Drawn after the hair, so a fringe never hides the mood. */
function Brows({ agentId }: { agentId: AgentId }) {
  const b = BROWS[agentId];
  return (
    <>
      <path className="brow bl" style={{ strokeWidth: b.w }} d={b.l} />
      <path className="brow br" style={{ strokeWidth: b.w }} d={b.r} />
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
    <path className="crease fine" d="M6.7 23q-1 1.4 0 2.8M41.3 23q1 1.4 0 2.8" />
    {/* the turn of the jaw */}
    <path className="shade" d="M9.5 31.6A17.4 17.4 0 0 0 38.5 31.6A19.6 19.6 0 0 1 9.5 31.6z" />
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
      {MARKS[agentId]}
      {children}
      <Brows agentId={agentId} />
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
      {/* a hairpin through the bun */}
      <path className="pin fine" d="M17.4-.7 30.8 3.7" />
      <circle className="bead fine" cx="17.2" cy="-.8" r="1.1" />
      <circle className="hue" cx="24" cy="2" r="4.1" />
      <path
        className="hue"
        d="M5.8 24.6C5.2 11.4 13.4 2.2 24 2.2S42.8 11.4 42.2 24.6C42.3 27.4 41.8 30 40.6 32.2C39.6 29.4 39.2 25.6 39 21.8C38.4 16.4 35.4 12.4 30.6 10.2C26.4 13.8 16.6 16.2 8.6 16C9 21.6 8.5 27.6 7.4 32.2C6.2 30 5.7 27.4 5.8 24.6Z"
      />
      <path className="band tie" d="M20.7 4.7q3.3 1.3 6.6 0" />
      <path
        className="strand fine"
        d="M21.9 1.2q2.1-2.2 4.2 0M30 8.4C25 11.2 17 12.9 9.8 13.1M29.2 6.5C24 8.7 16.8 9.8 11.8 9.7M7.6 19.6C7.9 23.5 7.5 27 6.9 29.6M40.4 20.8C40.6 24.4 40.9 27.4 41.2 29.8"
      />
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
        <circle className="rivet fine" cx="8.6" cy="15.7" r=".75" />
        <circle className="rivet fine" cx="39.4" cy="15.7" r=".75" />
      </g>
      {/* a moustache over the mouth, and the beard combed down */}
      <path className="beard" d="M24 30.7c-2.2-1-5.2 0-6.8 2.1 2.7.7 5.1.3 6.8-.9 1.7 1.2 4.1 1.6 6.8.9-1.6-2.1-4.6-3.1-6.8-2.1z" />
      <path className="strand pale fine" d="M16.6 34.4q.7 3.5 2.8 6.2M24 35.4v6.2M31.4 34.4q-.7 3.5-2.8 6.2M20.2 35.2q.4 3 1.6 5.6M27.8 35.2q-.4 3-1.6 5.6" />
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
      <path className="strand fine" d="M13.6 9.8q1.3-2.3 3.6-3.5M22.3 7.3q.6-1.5 1.7-2.3M30.4 6.4q1.9 1 3 2.9" />
      <path className="band" d="M6.6 16.6Q24 10.4 41.4 16.6" />
      <path className="bandfold fine" d="M8.6 16.5Q24 11.3 39.4 16.5M44.2 14.9l1.6-1.1M44.3 18.7l1.5 1" />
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
      <path className="strand fine" d="M13.8 10.4q-1.2 4-.7 7.8M19.8 6.8q-.9 6-.3 13.2M28.2 6.8q.9 6 .3 13.2M34.2 10.4q1.2 4 .7 7.8" />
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
      <path className="strand fine" d="M22.6 6C14.6 6.9 9.2 11.8 7.5 19.2M25.4 6C33.4 6.9 38.8 11.8 40.5 19.2M7.3 24.6q.2 4.6-.4 8.2M40.7 24.6q-.2 4.6.4 8.2" />
      <path className="leaf" d="M10.8 12.4c-2.7.2-4.7-1.2-5.5-3.7 2.7-.4 4.7 1 5.5 3.7zM13 9.4c-2-1.5-2.6-3.7-1.7-5.9 2.2 1.2 2.9 3.4 1.7 5.9z" />
      <path className="bandfold fine" d="M6.3 9.4l3.7 2.4M11.9 4.5l.8 4" />
      <g className="glasses">
        <circle className="glass" cx="17.4" cy="25.9" r="5.3" />
        <circle className="glass" cx="30.6" cy="25.9" r="5.3" />
        <path className="glass" d="M22.7 25.3h2.6M12.2 24.7 8.6 23.5M35.8 24.7l3.6-1.2" />
        <path className="glint fine" d="M14.3 23.4l1.7-1.7M27.5 23.4l1.7-1.7" />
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
      className={`crew fig-${hue} who-${agentId}${crop ? " crew-crop" : ""}${(crop ? size >= 40 : size >= 96) ? " crew-fine" : ""}`}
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
