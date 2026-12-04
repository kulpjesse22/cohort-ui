import { redirect } from "next/navigation";

/**
 * /cohort is the door most links outside the app use. It opens on the Board:
 * the Board is the product's face, and the #cohort channel is one row away in
 * the sidebar (/c/cohort). The query string travels with it, so ?theme=dark
 * still sets the theme for the visit.
 */
export default async function CohortPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(await searchParams)) {
    for (const one of Array.isArray(v) ? v : v === undefined ? [] : [v]) qs.append(k, one);
  }
  const tail = qs.toString();
  redirect(tail ? `/board?${tail}` : "/board");
}
