export type Listing = {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string; // comma-separated
  price?: number | null; // seller side (Product)
  budget?: number | null; // buyer side (Need)
};

// Catch-all categories get partial credit against anything, since a
// listing/need tagged "other" is explicitly saying "doesn't fit a specific
// bucket" rather than "this specific category".
const CATCHALL_CATEGORIES = new Set(["other-product", "saas-other"]);

// Words too generic to signal real overlap between a listing and a need —
// without this, two unrelated posts that both happen to say "looking for"
// or "software" would get credit for matching on those words.
const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "have", "has",
  "need", "needs", "needed", "want", "wants", "wanted", "looking", "look",
  "software", "service", "services", "product", "products", "our", "your",
  "are", "was", "were", "will", "can", "get", "use", "using", "used", "any",
  "all", "just", "into", "than", "then", "who", "what", "when", "where",
]);

// A light stemmer (not linguistically rigorous, just enough to fold plurals
// and -ing/-ed forms together) so "invoice"/"invoices" or "automate"/
// "automating" count as the same signal instead of missing each other.
const SIBILANT_PLURAL = /(?:[xsz]|ch|sh)es$/;

function stem(word: string): string {
  // Order matters: "bottles" must land on "bottle" (generic -s rule), not
  // "bottl" (naively stripping -es from any word ending in "es" — that
  // rule should only fire for genuine sibilant plurals like "boxes").
  if (word.length > 5 && word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (word.length > 5 && SIBILANT_PLURAL.test(word)) return word.slice(0, -2);
  if (word.length > 4 && word.endsWith("s") && !word.endsWith("ss")) {
    return word.slice(0, -1);
  }
  if (word.length > 6 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 5 && word.endsWith("ed")) return word.slice(0, -2);
  return word;
}

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2 && !STOPWORDS.has(w))
      .map(stem)
  );
}

// Maps a normalized/stemmed tag back to its original text, so callers can
// display "wireless" instead of an internal stemmed form like "wireles".
function parseTagMap(tags: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const raw of tags.split(",")) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const norm = stem(trimmed.toLowerCase());
    if (!map.has(norm)) map.set(norm, trimmed);
  }
  return map;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) if (b.has(item)) intersection++;
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function categoryScore(a: string, b: string): number {
  if (a === b) return 1;
  if (CATCHALL_CATEGORIES.has(a) || CATCHALL_CATEGORIES.has(b)) return 0.35;
  return 0;
}

// 1.0 when the price fits the budget, tapering linearly to 0 once the price
// reaches 2x the budget. A listing priced way outside what someone asked to
// spend shouldn't rank the same as one that actually fits.
function budgetScore(price: number, budget: number): number {
  if (budget <= 0) return price <= 0 ? 1 : 0;
  const ratio = price / budget;
  if (ratio <= 1) return 1;
  if (ratio >= 2) return 0;
  return 1 - (ratio - 1);
}

const WEIGHTS = { category: 0.45, tags: 0.25, text: 0.15, budget: 0.15 };

export type MatchBreakdown = {
  score: number;
  sameCategory: boolean;
  categoryScore: number;
  sharedTags: string[];
  tagScore: number;
  textScore: number;
  budgetFit: "within" | "over" | "unknown";
  budgetScore: number | null;
};

/**
 * Explains (and scores, 0 to 1) how well one listing matches another —
 * order-independent, so it works whether you pass (product, need) or
 * (need, product). Combines exact category match (with partial credit for
 * catch-all categories), tag overlap, loose keyword overlap between
 * title/description, and price-vs-budget fit when both sides specify one.
 */
export function explainMatch(a: Listing, b: Listing): MatchBreakdown {
  const catScore = categoryScore(a.category, b.category);

  const tagMapA = parseTagMap(a.tags);
  const tagMapB = parseTagMap(b.tags);
  const tagScore = jaccard(new Set(tagMapA.keys()), new Set(tagMapB.keys()));
  const sharedTags = [...tagMapA.keys()]
    .filter((k) => tagMapB.has(k))
    .map((k) => tagMapA.get(k)!);

  const textScore = jaccard(
    tokenize(`${a.title} ${a.description}`),
    tokenize(`${b.title} ${b.description}`)
  );

  const price = a.price ?? b.price;
  const budget = a.budget ?? b.budget;
  const hasBudgetSignal = price != null && budget != null;
  const budgetFitScore = hasBudgetSignal ? budgetScore(price!, budget!) : null;

  let score: number;
  if (budgetFitScore === null) {
    // No price/budget on one side (both are optional fields) — redistribute
    // that weight proportionally across the other three signals instead of
    // penalizing listings that simply didn't set a price or budget.
    const remaining = WEIGHTS.category + WEIGHTS.tags + WEIGHTS.text;
    score =
      (catScore * WEIGHTS.category +
        tagScore * WEIGHTS.tags +
        textScore * WEIGHTS.text) /
      remaining;
  } else {
    score =
      catScore * WEIGHTS.category +
      tagScore * WEIGHTS.tags +
      textScore * WEIGHTS.text +
      budgetFitScore * WEIGHTS.budget;
  }

  return {
    score,
    sameCategory: a.category === b.category,
    categoryScore: catScore,
    sharedTags,
    tagScore,
    textScore,
    budgetFit:
      budgetFitScore === null ? "unknown" : budgetFitScore > 0 ? "within" : "over",
    budgetScore: budgetFitScore,
  };
}

export function scoreMatch(a: Listing, b: Listing): number {
  return explainMatch(a, b).score;
}

export const MATCH_THRESHOLD = 0.15;

export function rankMatches<T extends Listing>(
  target: Listing,
  candidates: T[]
): { listing: T; score: number; breakdown: MatchBreakdown }[] {
  return candidates
    .map((listing) => {
      const breakdown = explainMatch(target, listing);
      return { listing, score: breakdown.score, breakdown };
    })
    .filter(
      (m) =>
        m.score >= MATCH_THRESHOLD &&
        // Budget fit alone can't make a match — it only refines ranking
        // among candidates that are already topically relevant. Otherwise
        // a wholesale phone-case listing would "match" an unrelated CRM
        // need just because the price happens to fit the budget.
        (m.breakdown.categoryScore > 0 ||
          m.breakdown.tagScore > 0 ||
          m.breakdown.textScore > 0)
    )
    .sort((a, b) => b.score - a.score);
}
