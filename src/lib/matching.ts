export type Listing = {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string; // comma-separated
};

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2)
  );
}

function parseTags(tags: string): Set<string> {
  return new Set(
    tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
  );
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) if (b.has(item)) intersection++;
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Scores how well a product listing matches a client need, from 0 to 1.
 * Weighted: exact category match matters most, then tag overlap, then
 * loose keyword overlap between title/description text.
 */
export function scoreMatch(product: Listing, need: Listing): number {
  const categoryScore = product.category === need.category ? 1 : 0;
  const tagScore = jaccard(parseTags(product.tags), parseTags(need.tags));
  const textScore = jaccard(
    tokenize(`${product.title} ${product.description}`),
    tokenize(`${need.title} ${need.description}`)
  );

  return categoryScore * 0.5 + tagScore * 0.3 + textScore * 0.2;
}

export const MATCH_THRESHOLD = 0.15;

export function rankMatches<T extends Listing>(
  target: Listing,
  candidates: T[]
): { listing: T; score: number }[] {
  return candidates
    .map((listing) => ({ listing, score: scoreMatch(target, listing) }))
    .filter((m) => m.score >= MATCH_THRESHOLD)
    .sort((a, b) => b.score - a.score);
}
