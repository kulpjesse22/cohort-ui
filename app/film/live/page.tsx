import { PromoFilm } from "@/components/PromoFilm";

/**
 * The film as it is drawn, live and silent: what the recorder films
 * (dar-es-salaam tools/film.mjs calls window.__filmStart() on ?hold=1).
 * The finished film, with sound, is /film.
 */
export const metadata = { title: "Cohort — film, live", robots: { index: false } };

export default function FilmLivePage() {
  return <PromoFilm />;
}
