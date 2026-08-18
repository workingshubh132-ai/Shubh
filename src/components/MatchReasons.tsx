import type { MatchBreakdown } from "@/lib/matching";

export default function MatchReasons({ breakdown }: { breakdown: MatchBreakdown }) {
  const badges: string[] = [];

  if (breakdown.sameCategory) badges.push("Same category");
  else if (breakdown.categoryScore > 0) badges.push("Related category");

  if (breakdown.sharedTags.length > 0) {
    badges.push(
      `${breakdown.sharedTags.length} shared tag${breakdown.sharedTags.length > 1 ? "s" : ""}: ${breakdown.sharedTags.slice(0, 3).join(", ")}`
    );
  }

  if (breakdown.budgetFit === "within") badges.push("Fits budget");
  else if (breakdown.budgetFit === "over") badges.push("Over budget");

  if (badges.length === 0) return null;

  return (
    <div className="mt-1 flex flex-wrap gap-1.5">
      {badges.map((b) => (
        <span
          key={b}
          className="rounded-full bg-black/5 px-2 py-0.5 text-xs text-black/60 dark:bg-white/10 dark:text-white/60"
        >
          {b}
        </span>
      ))}
    </div>
  );
}
