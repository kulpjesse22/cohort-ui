# Design Guide

<!--
## How To Use This File

- This is the project's single source of truth for concrete visual style:
  tokens, components, spacing, type, motion, and voice.
- Builders (Augustus, Julius) read it before writing any UI and match it.
- Hephaestus designs within it; Athena and Hephaestus check adherence. When a
  style choice conflicts with an outside pattern, THIS FILE wins.
- Interaction behavior, terminology, and domain rules live in `UX.md`, not here.
-->

The concrete visual language for Cohort. Hephaestus designs within it, builders
match it, reviewers check adherence to it. If it is not written here, it is not
the standard.

## The refresh of 2026-12-04 (Jesse's direction)

"Sharper and more modern", following Linear, the reference for all of Jesse's
UI work, and in line with the rest of his portfolio. A refresh, not a
redesign: every screen, part and word is where it was. What changed, as rules:

1. **Neutral greys, no warm ground.** The cream canvas and rails are gone.
2. **One shell tone, the work in an inset panel.** The sidebar and the frame
   share a tone; the page sits in a panel 8px in from the window with a
   hairline edge and 10px corners. The context rail is a column inside it.
3. **Inter throughout**, at Linear's weights (400 / 510 / 590 / 680), with
   chrome at 13px. Lato and Bricolage Grotesque are gone; the lead of a screen
   is the same face set larger and tighter.
4. **No uppercase.** Section labels are 12px, medium, `ink-3`, sentence case.
5. **Colour sits in marks, never in words or buttons.** The brand pink is the
   mark; "Cohort" beside it is ink. A verdict's mark has its hue; the word is
   ink. The primary action is ink on the ground, not pink.
6. **Hairlines over fills.** Cards (board, settings, registry) are white with
   a 1px edge instead of a grey fill. Shadows only on floating layers.
7. **One header row, 44px.** A screen's name, then what it is in grey beside
   it. Sidebar rows are 28px at `lg`, 36px on phones for the thumb.

A second pass the same day, after Jesse said it "still feels a bit dense and
heavy" with "a lot going on". Same parts, less weight:

8. **Medium, not semibold.** Only the welcome headline and a profile's name
   are 590. Every other title, name and label is 510 and leads by tone.
9. **The header says one thing.** The screen's name, then the status line in
   grey and search as an icon. The description stays for screen readers.
10. **A lane does not repeat itself.** On the Board, cards in an agent's lane
    drop the agent's avatar and name. Lanes have no grey blocks; only Needs
    you keeps a faint wash.
11. **Secondary detail waits.** In the sidebar an agent's rank is its ticks
    (the word is in the tooltip) and the fold arrow shows on hover. The
    composer's key hint shows once you are in the box.
12. **The context rail is for glancing.** Pinned files are `ink-3`, about
    seven lines tall, and fade out at the bottom instead of ending in a cut.

A third change the same day, to the shape rather than the look (Jesse: "lets
start with this for now and see where it gets us"):

13. **The Board is the face.** Every door into the app opens on it: the
    welcome's links and `/cohort`, which now redirects to `/board` and keeps
    its query string. The #cohort channel is at `/c/cohort`, one row away. The
    tour still ends on `/start`, its own first-run handoff.
14. **The context rail is shut until asked for.** A panel icon in the header
    opens it (`aria-pressed`), its own header has a close, and at `lg` the
    choice is remembered in the browser (`cohort-rail`). Below `lg` it is the
    same drawer as before. While it is shut, a dot on the icon says the agent
    has put a file on the table. The tour keeps the rail open: there it is
    part of the picture.

A fourth change, after Jesse pointed at hilos.sh (a team chat where agents are
members) and said its UI snippets "look more colorful and playful". Borrowed
as patterns, drawn with Cohort's own crew and hues; none of its art is used:

15. **Play comes from flat colour.** One hue per agent, carried by the
    figure's hair, so a teammate is a colour you can find across a screen.
    On the Board, Needs you is a flat butter-yellow field, the one column
    asking for a person. No gradients, no glow, and words and buttons still
    stay ink (rule 5).

    *Changed the same day, on Jesse's word:* the pastel tile behind each
    figure is gone. An avatar is the agent's face alone, the head cut out
    with no tile, ring or corners behind it, "like iOS" shows a drawn
    contact. The profile shows the same head, large. Human initials sit in a
    circle. Do not put a tile or a ring back behind a face.

    *Redrawn 2026-12-08, after a reviewer's note* ("the visual design of
    these characters is not good enough"): the crew is drawn a second time,
    on the same rig, closer to a kokeshi doll than an anime figure. Every
    edge is one clean curve. The eye is one ink shape with a single light:
    no white, no coloured iris, no lashes, no blush at rest. Ink draws brows
    and glasses, cream draws trim, bands and pips, and nothing else has a
    line. Brows sit over the hair. Each teammate has their own skin tone and
    one thing only they wear (a bun, a headband, a cowlick, glasses, a visor
    and beard). The five hues are dye colours tuned to sit together, not
    Tailwind's stock 600s. Do not bring back sparkles, gloss streaks or
    zig-zag fringes. The rules are at the top of `components/CrewFigure.tsx`.

    *Fine marks, the same day, on Jesse's ask* ("push hard on the details of
    the cohort characters, add crease lines on face, other small details
    that make it feel more authentic"): a third weight, class `fine`, shown
    only on a figure big enough to hold it (`crew-fine`: a head from 40px, a
    full figure from 96px, and the film). An eyelid fold, a nose, the crease
    under the lip, an ear's fold, strands in the hair; freckles on Julius, a
    mole on Athena, lines at Hephaestus's eyes and a moustache. The kimono
    is worn as one is worn: closed left over right (a "y" from the front;
    never mirror it), an under-robe at the collar, a clasp on the sash cord,
    one crest on the sleeve, a wave pattern at the hem, white tabi in
    sandals. A fine mark is a darker tone of what it sits on, never ink. A
    20px avatar shows none of them.

    *A second pass of detail* (Jesse: "push harder on visual design
    details"): each teammate has a hem pattern of their own, a real one
    chosen for the job (Claudia seigaiha waves, Augustus yagasuri arrow
    feathers, Julius mameshibori dots, Athena shippo linked circles,
    Hephaestus kikko tortoiseshell), and brows of their own (`BROWS`). The
    eye takes a little light back up from below, and a cuff is open, with
    the hand coming out of the dark inside it. In the film every scene has
    a floor behind the figures (`floor()`) and the grain of printed paper
    over the flat colour (`GRAIN`); the film is encoded at crf 24 because
    grain is costly.
16. **A handoff waiting on you has two buttons.** Approve, and Request changes
    with a short box ("What changes are needed?"). The verdict is kept in
    this browser (`cohort-local-verdicts`) and laid over the handoffs before
    they resolve, so Reviews, the Board and My agents agree: approved moves
    to Done, a request goes back to its author with the note. The line under
    it says nothing is written to the repo, and Undo puts it back.

17. **The film.** `/film` plays a 55-second film with sound, linked from the
    welcome screen ("Watch the film"). It is a recording of `/film/live`,
    where the crew act as puppets (`FilmActor`) on one clock (`PromoFilm`):
    each beat is a scene between them, and each cut is its own wipe. The
    file is `public/film/cohort-promo.mp4`; re-record it when the film
    changes.

Jesse confirmed the brand rule on 2026-12-04: the pink stays in the mark, and
the name and the primary action are ink ("i like this direction go with it").

Where a section below still describes the earlier look, this list wins.

## Overview

- **Surface:** Cohort workspace — sidebar, thread, profile timeline, context rail.
- **Design intent:** calm, dense, and quiet — but with character. A reference
  document you scan, not an app that demands attention, and not a sterile one
  either.

### The craft stance

Delight here comes from **craft and character, not effects.** The product should
be enjoyable to use without ever competing with the work it displays.

Permitted, and encouraged:

- **Expressive typography.** A real scale, with genuine contrast between a
  moment and a row. This is the single largest source of perceived quality.
- **Distinctive identity.** Agents carry their own marks, not generic initials.
- **Warmth in language.** Empty states and microcopy may have a voice. Blank is
  not the same as neutral.
- **Responsive feedback.** Hover, focus, and press states should feel immediate
  and considered. A 120ms colour transition is craft, not decoration.
- **Exactly one celebratory moment:** the promotion entry. It is the emotional
  peak of the product and is allowed to look like it.

Still forbidden:

- Decorative gradients, drop shadows used for depth, glows.
- Entrance animations, parallax, scroll-triggered reveals, shimmer.
- Motion that does not aid comprehension.
- Anything that costs legibility or contrast.

If a change makes a screenshot busier without making the work easier to read,
it is out of scope.

### Principles

Every screen is checked against these. They are rules about hierarchy and
honesty, not a look.

1. **One thing leads.** Each screen has one element in the display face: the
   welcome headline, a profile's name, the timeline's sentence, memory's three
   counts against their caps, the promotion. Everything else steps down by
   size, weight or tone, never by putting it in a box.
2. **Two families, one job each.** Inter reads, operates and leads (the lead
   is larger and tighter, not a second face). JetBrains Mono marks the record:
   a file path, a SHA, a file's contents. If it is not in the repo, it is not
   mono.
3. **Shape carries state.** Entry kinds, verdicts, provenance and rank read in
   grayscale. Hue repeats what the shape says; it is never the only signal.
4. **Hue means one thing, and lives in a mark.** Agent hues are identity.
   Verdict hues are verdicts. The brand pink is the product's mark. Nothing
   borrows another's hue for emphasis, and no word or button is set in a hue.
5. **Space before lines.** Groups separate by space and a 1px hairline. Boxes
   are kept for things that really are objects: the composer, inputs, the
   welcome preview, floating panels.
6. **Say where it came from.** Every surface says whether it reads the repo or
   shows a staged example, up front rather than behind a click (see
   Provenance under States).
7. **Quiet chrome.** The header, rails and sidebar hold still and stay small,
   so the page's subject is the loudest thing on it.
- **Platforms:** web. Single breakpoint at Tailwind `lg` (1024px); below it the
  side panels become drawers.
- **Light / dark:** both, as peer themes. Neither is the "real" one. Light is
  the default for a first-time visitor;
  the choice persists once made, and `prefers-color-scheme` seeds the
  first visit. `?theme=dark` or `?theme=light` on any route overrides it
  for that tab's visit, before first paint and inside an iframe too. It is
  never stored as the preference and is dropped from the URL; the toggle
  ends it.

## Colors

Colors are **semantic tokens**, not raw Tailwind classes. Every token has a
light and a dark value, defined once in `app/globals.css` and consumed as
`bg-canvas`, `text-ink`, `border-line`, and so on. Never write a raw
`zinc-*` class in a component — if a color is missing, add a token.

Neutrals (cool-neutral greys, read off Linear's ramp rather than zinc):

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `canvas` | `#ffffff` | `#161618` | The inset panel: where the work is |
| `panel` | `#fbfbfc` | `#131315` | Context rail, a quiet step off canvas |
| `raised` | `#f5f5f7` | `#1e1e21` | Code, quoted files, wells, skeletons |
| `card` | `#ffffff` | `#1d1d20` | An object with a hairline: board card, settings card |
| `ink` | `#1b1b1f` | `#f1f1f3` | Primary text |
| `ink-2` | `#4a4a54` | `#a2a2ad` | Body copy, descriptions |
| `ink-3` | `#6a6a75` | `#82828e` | Labels, times, metadata (the AA floor) |
| `ink-4` | `#a3a3ad` | `#55555f` | Rules, placeholders, disabled |
| `line` | `#ebebee` | `#242428` | Hairlines, panel edges |
| `line-strong` | `#dcdce1` | `#34343a` | Inputs, floating panels, keys |
| `hover` | `#f5f5f7` | `#1c1c1f` | Row hover |
| `active` | `#ebebee` | `#26262a` | Selected row |

**The shell.** The sidebar and the frame around the panel share one tone
(`sidebar`: `#f5f5f6` light, `#0e0e10` dark). It is not a third identity any
more, only the ground the panel sits on. It keeps its own text tokens
(`sidebar-ink`, `-ink-2`, `-ink-3`, `-line`, `-hover`, `-active`) so the two
grounds can be tuned apart; today they match the main ramp.

Meaning colors: verdicts and status, never emphasis. The hue is drawn by the
mark; the word beside it is `ink` or `ink-2`. Inline errors are the one text
that takes `revise`. Each needs a light value that holds contrast on a bright
ground, so the light theme steps *darker*:

| Token | Light text | Dark text | Means |
| --- | --- | --- | --- |
| `approved` | `#0a7d5a` | `#5fd4a6` | Approved, promotion |
| `fixes` | `#b45309` | `#f0c060` | Approved with fixes |
| `revise` | `#c2254a` | `#f58aa0` | Revise, error |

Per-agent identity hues, used only for avatars and registry names. Same rule —
`600` in light, `300` in dark: Claudia `violet`, Augustus `sky`, Julius `teal`,
Athena `amber`, Hephaestus `rose`.

**Brand accent.** `brand` (`#ff1493`) is fixed across both themes. It is the
mark (`CohortMark` in `Brand.tsx`: three people on one ring) and the tour's
current step, and nothing else. The name beside the mark is ink. The primary
action anywhere is `btn-primary`: `control` on `control-ink`, ink on the
ground. The old pink wordmark image is no longer used in the product.

**Code.** Inside the diff panel only, and never outside it: a muted syntax set
(`syn-keyword`, `syn-string`, `syn-type`, `syn-number`, `syn-comment`) and the
diff tints (`diff-add`, `diff-del`, with `diff-add-ink` / `diff-del-ink` for
the signs and line counts). Each holds AA on `code-bg` in both themes. The
hues are low-chroma on purpose, and the `+`/`−` sign says what the tint says.

- **Contrast target:** WCAG AA (4.5:1) for body text, in **both** themes. A
  token that passes in dark and fails in light is a bug, not a tradeoff.
- Color is never the only signal (see `UX.md`), so hues may soften — but the
  text label carrying the same meaning must always be present.

## Typography

- **UI and lead:** Inter, variable, with `cv01` and `ss03` on and body
  tracking of −0.011em: Linear's face and settings. The lead of a screen
  (`font-display`) is Inter at its largest optical size, not a second family.
- **Mono:** JetBrains Mono, for the repo record only: file paths, SHAs, file
  contents. Mono keeps default tracking and sits at 11px beside 12–13px text.

**Weights are tokens: 400 / 510 / 590 / 680** (`font-normal`, `font-medium`,
`font-semibold`, `font-bold`). Medium is a real step now: labels and selected
rows use it, names and titles use semibold. Never write a raw weight.

The scale, defined once in `app/globals.css` (`@theme`). Use the names.

| Token | Size / line | Weight | Use |
| --- | --- | --- | --- |
| `text-hero` | 52 / 1.02, −0.036em | 590 | Welcome headline only (`sm` and up) |
| `text-lead` | 32 / 1.1, −0.03em | 590 | A profile's name; the welcome headline on phones |
| `text-title` | 24 / 1.2, −0.024em | 590 | A screen's lead sentence (two-tone: ink, then `ink-3`), a handoff's title, the promotion, the 404 |
| `text-figure` | 24 / 1.1, −0.024em | 590, tabular | Stat figures |
| `text-heading` | 14 / 1.4, −0.012em | 590 | Entry titles, tier names, names in cards |
| `text-body` | 14 / 1.6 | 400 | Reading text: messages, entry detail, rules |
| `text-ui` | 13 / 1.45 | 400–590 | Chrome: sidebar, header, rows, card titles, buttons |
| `text-meta` | 12 / 1.45 | 400 | Times, provenance, captions, secondary lines |
| `text-label` | 12 / 1.35 | 510 | Section labels (sentence case, `ink-3`); mono paths drop to 11 |

Rules:

- **Chrome is 13px, reading text 14px.** Emphasis comes from tone steps
  (`ink`, `ink-2`, `ink-3`), not extra sizes.
- **No uppercase anywhere.** A section label is `text-label font-medium
  text-ink-3` in sentence case.
- **Nothing under 11px, nothing meaningful in `ink-4`.**
- **A keyboard hint is a key:** `<kbd>` draws an 18px key with a hairline.

## Spacing & Layout

- **Scale:** Tailwind default. In practice 1.5 / 2 / 3 / 4 / 5 / 6.
- **Shell:** at `lg`, a 240px sidebar on the shell tone with no edge, then
  one inset panel (8px from the window, 10px corners, `line` border) holding
  the main column and the 300px context rail. The header is one 44px row
  (`PageTitle`: the name in ink, what it is beside it in `ink-3`), matched by
  the rail's header. Page gutters are 20px. Below `lg` the panel is edge to
  edge and the sidebar (256px) and rail (320px) are drawers. Reviews and
  Settings drop the rail: Reviews brings its own list panel (336px) beside
  the handoff. Below `lg` the list and the handoff are separate screens, with
  "All reviews" leading back. The Board drops it too; its Display panel
  (304px) opens on the right at `lg` and as a bottom sheet below it.
- **Sidebar:** top to bottom: the workspace menu (wordmark and chevron), search
  and compose; Inbox and My agents; the collapsible Workspace group (Board,
  timeline, memory, the shared channels); Your agents, each expandable to its
  Conversations and Reviews; then Try, pinned to the bottom above Settings and
  the theme toggle. Rows are 28px at `lg` (36px on phones) at `text-ui`;
  group labels are sentence-case `text-label`. The head is the mark and the
  name, search, and compose as the one raised key. No row carries a count. Collapsed groups are remembered in the browser.
- **Board:** columns 264px wide on a horizontally scrolling canvas, 8px apart.
  Column headers stick to the top; swimlane headers stick to the left so a
  lane's name stays in view on a phone.
- **Reading width:** timeline, profile and memory cap at `max-w-2xl` with
  48px above the lead (32px on phones). Message text caps at 44rem.
- **Density:** compact rows, generous sections. 6–7 between timeline entries,
  10 between day groups, 14 between memory tiers.

## Elevation & Depth

- Depth comes from background steps and borders, not shadows.
- Shadows are for floating layers only: mobile drawers (`shadow-2xl`, removed
  at `lg`) and menus, popovers, the palette and the tour caption (`menu-pop`,
  one soft shadow). Cards never have one. Two small exceptions belong to
  affordances, not depth: the faint inset of a pressed control and the hairline
  lift of a segmented toggle's chosen pill (below).

## Affordances

How a control answers the hand. The behaviour follows Linear; the colours stay
Cohort's neutral ink. Classes live in `globals.css` § Affordances.

- **Hover and press indent.** A control is pressed *into* its surface: a faint
  ink tint plus a soft inset shadow on hover (`aff`), a little deeper on press,
  120ms in and 60ms on press. No outline and no border change, ever. Keyboard
  focus is the same indent with a soft inset ring.
- **Icon buttons** are borderless, use the line icons in `Icons.tsx` (16px box,
  1.5 stroke, round caps) and sit in `ink-3` until hovered or active. Each has
  an `aria-label`; the composer's and the theme toggle's also show a `data-tip`
  tooltip.
- **Segmented toggles** (`seg`): no outer border. A tinted track; the chosen
  option is a filled, slightly raised pill.
- **Chips and filters** (`chip`): plain text when off, a filled tint when on.
  No outlined pills. Colour swatches follow the same rule.
- **Secondary buttons** (`aff-fill`): a quiet tint at rest instead of a border.
- **Theme toggle:** sun and moon only, no words; "Light theme" / "Dark theme"
  as label and tooltip.
- **Switches** (`switch`, on Settings): 28×16 and flat; a filled `control`
  track when on, plain grey when off, no outline. The knob slides 120ms and
  not at all under reduced motion. `role="switch"`, labelled by its row.
- **Dropdowns** in settings rows are native `select`s with `aff-fill`: a quiet
  tint, a line chevron, `text-meta`. Native so phones get their own picker.
- **Menus** (the share menu on a handoff): a floating panel on `canvas` with a
  `line-strong` border and no shadow. Rows are `aff`, a line icon then the
  label, with a `text-meta` hint on the right. Groups split by a hairline and
  a section label ("Open in"). Arrow keys, Home and End move; Escape closes
  and hands focus back. A copy is confirmed on the row itself ("Copied"),
  never by a toast.
- **Tabs** are chips with `role="tab"`; the chosen one is filled via
  `aria-selected`. Arrow keys move between them.
- **Board cards** (`board-card`): `card` on the column's wash, `rounded-lg`,
  a 1px `line` edge. Hover tints it and steps the edge to `line-strong`;
  focus adds the inset ring. Title is `text-ui` medium.
- **Primary button** (`btn-primary`): ink on the ground, 28px tall (36px for
  the welcome's one action), `rounded-md`. One per surface at most.
- **Cards** (`card`): `card` fill with a 1px `line` edge, `rounded-lg`. For
  settings groups, registry rows, the first-run card and the agent editor.
- **Column wash** (`board-col`, `board-col-head`): a 2% ink tint, 4% on Needs
  you. Neutral on purpose: hue belongs to verdicts, and a column is not one.
- **"+ New"** is a bare `aff` row in `ink-3`: in each lane's Queued cell, or in
  the lane header when columns are by priority. It opens the channel where a
  task is briefed; it never creates anything by itself.
- **Display properties** are chips with `aria-pressed`: filled when shown.

## Motion

- **Durations:** 200ms for drawers, 300ms for progress fills, 500ms for
  spotlight dimming.
- Only these animate: drawer transforms, opacity for tour focus, skeleton
  pulse, and a switch's knob (120ms). Nothing animates on load, and under
  reduced motion the drawers and the knob jump.
- Layout never animates. No entrance transitions on threads or timelines.

## Shape & Radius

- `rounded-md` for controls and rows, `rounded-lg` for cards and panels,
  `rounded-xl` for the tour caption bar. `rounded-full` for dots and progress.
- Borders are 1px. The only 2px stroke is the tour's highlight ring.

## Components

| Component | Variants | Notes |
| --- | --- | --- |
| Avatar | agent (crew face, cut out, no tile), human (initials in a circle); `sm` / `md` / `lg` | Agents carry a corner dot. |
| Marks (`Marks.tsx`) | kind, verdict, provenance, rank | The only way state is drawn. See States. |
| Channel row | default / active | Active is a filled ink tint (`aria-current`). |
| Registry row | — | Avatar, name, title, then the seniority word and its rungs. No badge box. |
| Message | agent / user, optional pinned | Avatar left, stacked meta and body right. Pinned is a pin glyph and the word. |
| Timeline entry | task / review / lesson / decision / brief / promotion | A kind mark on a hairline rail. Promotion is set in `text-title` between two `approved-line` hairlines, no fill. |
| Figure row | — | Display figure over a `text-meta` label, the row between two hairlines. No tiles. |
| Context doc | content / empty / missing | Mono `pre` behind a left hairline, capped at `max-h-56`. |
| Handoff indicator | `relay` / `line` | `relay` (flat discs of each agent's hue, a hairline pill, no gloss or glow) where the handoff is the subject: the welcome preview. `line` in app chrome, including the guided tour, which is the app with a caption over it. |
| Tour caption | — | A `rounded-xl` floating panel on `canvas` with a 1px border and the `menu-pop` shadow. Step dots are grey; the current one is brand. Keys are drawn as keys. |
| Composer | — | An inset `rounded-xl` box with a `line-strong` edge, 20px in from the panel. Auto-growing textarea, inline error below. |
| Skeleton | thread / rail | Pulsing shapes matching real content. |
| Review row | — | Title, then a handoff mark and its status in `text-meta`; the author's avatar and the age on the right. Selected is the filled ink tint. |
| Diff panel | — | A `rounded-lg` object on `code-bg` with a 1px border. File header in mono with `+n −m`. Rows carry old and new numbers, a `+`/`−` sign, the line tinted `diff-add`/`diff-del`. At `lg` an "After" column sits beside it in one quiet tone (`ink-3`, no syntax hue). Lines wrap with a two-character hang; ligatures off. |
| Settings card | — | Rows on a `card`, `rounded-lg`, 1px edge, split by hairlines. Label (`text-ui` medium) and hint left, one control right. |
| Board column | state / priority | Header: a board-state (or priority) mark, the name, the count, on the column wash. |
| Board card | — | Task (two lines), an optional note, the last line as "Name: text", then avatar and name, priority bars and word, provenance mark, age. Each part after the task is a display property. |
| Swimlane | agent / project / none | A chevron, the avatar or folder mark, the name, the count. Collapses; remembered. |
| Display panel | side / sheet | Layout `seg`, three compact selects, three switches, property chips, then Reset and Set default. Escape closes and returns focus. |
| Workspace menu | — | The wordmark and a chevron. The one workspace there is, then Welcome and the tour. |

## States

- **Empty** — a plain sentence in `ink-3` that says what will appear there.
  Never an illustration, never a dashed box.
- **Loading** — skeletons shaped like the content. Never a spinner.
- **Error** — inline, `revise`, adjacent to the failed control, input preserved.
- **Disabled** — `opacity-40` plus `cursor-not-allowed`.
- **Missing vs. empty** — two shapes and two sentences: a struck ring for a
  file that is not in the repo, a dashed ring for one that is still an
  unfilled template. See `UX.md`.
- **Kinds** — shipped: filled square; review: ring; lesson: open diamond;
  decision: filled diamond; brief: open wedge; promotion: filled chevron.
  All `ink-3` except the promotion's laurel, which takes `approved`; its title
  is ink.
- **Verdicts** — approved: filled check; approved with fixes: half-filled
  ring; revise: a ring that turns back on itself. The mark is in its verdict
  hue; its word is ink.
- **Handoffs** — waiting: open wedge; in review: ring with a centre dot;
  verdicts use the verdict marks; filed: filled square. A stale close is the
  settings acting, not a judgment, so it stays `ink-3` whatever it is called:
  closed is a barred ring, returned a turn-back arrow, parked two bars.
- **Provenance** — filled dot: read live from the repo; half dot: a committed
  snapshot; open ring: seeded to show a shape; dashed ring: illustrative,
  nothing behind it. Shown at the top of the surface it describes.
- **Long content** — `pre` blocks scroll internally; titles truncate; body wraps.
- **Placeholder data** — anything not yet derived from evidence carries a visible
  caveat. See the seniority note in the sidebar footer.

## Voice & Content

- Plain and specific. Say what a thing is, not what it is like.
- Labels name the destination or result: "View profile", "Message #julius",
  never "Manage" or "View details".
- Sentence case everywhere, section labels included.
- Dates as "Jul 30, 2026". Times as "Jul 30, 7:02 AM".
- Never claim more than is true. If a value is a placeholder, the UI says so.

## Accessibility

- All actions reachable by keyboard; Enter sends, Shift+Enter newlines.
- Icon-only buttons carry `aria-label` ("Open channels", "Open pinned context").
- Color is never the only signal: verdicts pair color with their text label, and
  entry kinds pair a dot with a word.
- Decorative marks (`▶`, timeline rail, icons) are `aria-hidden`.
- Minimum target 32px on interactive rows.

## Do's and Don'ts

- **Do:** let hierarchy come from spacing, weight, and muted text.
- **Do:** show evidence next to any status.
- **Don't:** introduce a new accent hue for emphasis. Hues carry meaning.
- **Don't:** add shadows, gradients, or entrance animations.
- **Don't:** use a spinner where a skeleton fits.
