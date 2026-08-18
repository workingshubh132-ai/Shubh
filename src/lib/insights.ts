import "server-only";
import { prisma } from "@/lib/db";
import { categoryLabel, isSaasCategory } from "@/lib/categories";

export type CategoryDemand = {
  category: string;
  label: string;
  count: number;
};

export type IndustryDemand = {
  industry: string;
  topCategory: string;
  topCategoryLabel: string;
  count: number;
};

/**
 * Aggregates every client "need" ever posted that falls under a SaaS
 * category, ranking which SaaS categories are most requested overall and,
 * per industry, which single SaaS category that industry asks for most.
 * This is derived entirely from real submissions on the platform — it
 * starts empty (or with the demo seed) and grows as people post needs.
 */
export async function getSaasCategoryDemand(): Promise<CategoryDemand[]> {
  const needs = await prisma.need.findMany({
    select: { category: true },
  });

  const counts = new Map<string, number>();
  for (const { category } of needs) {
    if (!isSaasCategory(category)) continue;
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([category, count]) => ({
      category,
      label: categoryLabel(category),
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

export async function getSaasDemandByIndustry(): Promise<IndustryDemand[]> {
  const needs = await prisma.need.findMany({
    where: { industry: { not: null } },
    select: { category: true, industry: true },
  });

  const byIndustry = new Map<string, Map<string, number>>();
  for (const { category, industry } of needs) {
    if (!industry || !isSaasCategory(category)) continue;
    if (!byIndustry.has(industry)) byIndustry.set(industry, new Map());
    const catCounts = byIndustry.get(industry)!;
    catCounts.set(category, (catCounts.get(category) ?? 0) + 1);
  }

  const result: IndustryDemand[] = [];
  for (const [industry, catCounts] of byIndustry) {
    let top: [string, number] | null = null;
    for (const entry of catCounts) {
      if (!top || entry[1] > top[1]) top = entry;
    }
    if (top) {
      result.push({
        industry,
        topCategory: top[0],
        topCategoryLabel: categoryLabel(top[0]),
        count: top[1],
      });
    }
  }

  return result.sort((a, b) => b.count - a.count);
}

export async function getPlatformStats() {
  const [productCount, needCount, userCount] = await Promise.all([
    prisma.product.count(),
    prisma.need.count(),
    prisma.user.count(),
  ]);
  return { productCount, needCount, userCount };
}
