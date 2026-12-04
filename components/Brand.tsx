/**
 * The brand. The mark carries the hue; the name beside it is set in ink, so
 * colour sits in a mark and never in a word. Three people on one ring.
 */
export function CohortMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" className={`shrink-0 text-brand ${className ?? ""}`}>
      <circle cx="10" cy="11" r="5.6" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="10" cy="4.7" r="3.1" fill="currentColor" />
      <circle cx="4.3" cy="14.4" r="3.1" fill="currentColor" />
      <circle cx="15.7" cy="14.4" r="3.1" fill="currentColor" />
    </svg>
  );
}

export function Wordmark({ size = "sm" }: { size?: "sm" | "md" }) {
  return (
    <span className="flex items-center gap-2">
      <CohortMark className={size === "md" ? "h-[22px] w-[22px]" : ""} />
      <span
        className={`font-semibold text-current ${size === "md" ? "text-[17px] tracking-[-0.02em]" : "text-ui tracking-[-0.012em]"}`}
      >
        Cohort
      </span>
    </span>
  );
}
