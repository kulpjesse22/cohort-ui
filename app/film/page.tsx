import Link from "next/link";

/**
 * The film: fifty-five seconds, with sound. It is a recording of
 * /film/live with a soundtrack made in code, kept in public/film/.
 */
export const metadata = {
  title: "Cohort — the film",
  description: "Fifty-five seconds on how a team of agents earns trust.",
};

export default function FilmPage() {
  return (
    <main className="fixed inset-0 flex flex-col bg-black">
      <div className="flex h-11 shrink-0 items-center px-3">
        <Link href="/" className="flex h-7 items-center rounded-md px-2 text-ui text-white/70 hover:text-white">
          ← Cohort
        </Link>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center px-3 pb-11">
        <video
          src="/film/cohort-promo.mp4"
          poster="/film/cohort-promo-poster.jpg"
          controls
          autoPlay
          playsInline
          preload="auto"
          aria-label="Cohort, the film. Julius cheers Done three times and wilts when asked who checked; Claudia asks before assigning; Augustus and Julius build side by side; Athena sends Augustus's work back and he fixes it; you approve; Julius is promoted; the team of five."
          className="max-h-full max-w-full rounded-lg"
        />
      </div>
    </main>
  );
}
