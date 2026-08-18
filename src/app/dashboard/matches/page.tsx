import { requireCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { categoryLabel } from "@/lib/categories";
import { rankMatches } from "@/lib/matching";
import MatchReasons from "@/components/MatchReasons";

export default async function MatchesPage() {
  const user = await requireCurrentUser();

  const [myProducts, myNeeds, otherNeeds, otherProducts] = await Promise.all([
    prisma.product.findMany({ where: { sellerId: user.id } }),
    prisma.need.findMany({ where: { buyerId: user.id } }),
    prisma.need.findMany({
      where: { buyerId: { not: user.id } },
      include: { buyer: { select: { name: true, email: true } } },
    }),
    prisma.product.findMany({
      where: { sellerId: { not: user.id } },
      include: { seller: { select: { name: true, email: true } } },
    }),
  ]);

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-semibold">Your matches</h1>
      <p className="mt-1 text-black/60 dark:text-white/60">
        Ranked by category, tag overlap, keyword similarity, and price-vs-budget fit.
      </p>

      <section className="mt-10">
        <h2 className="text-lg font-medium">
          Clients who might want what you&apos;re selling
        </h2>
        {myProducts.length === 0 && (
          <p className="mt-3 text-sm text-black/60 dark:text-white/60">
            List a product first to see matching clients.
          </p>
        )}
        <div className="mt-4 flex flex-col gap-6">
          {myProducts.map((product) => {
            const matches = rankMatches(product, otherNeeds).slice(0, 5);
            return (
              <div
                key={product.id}
                className="rounded-lg border border-black/10 p-5 dark:border-white/10"
              >
                <h3 className="font-medium">{product.title}</h3>
                <p className="text-xs text-black/50 dark:text-white/50">
                  {categoryLabel(product.category)}
                </p>
                {matches.length === 0 ? (
                  <p className="mt-3 text-sm text-black/60 dark:text-white/60">
                    No matching client needs yet.
                  </p>
                ) : (
                  <ul className="mt-3 flex flex-col gap-2">
                    {matches.map(({ listing: need, score, breakdown }) => (
                      <li
                        key={need.id}
                        className="rounded-md bg-black/5 px-3 py-2 text-sm dark:bg-white/5"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-medium">{need.title}</span>{" "}
                            <span className="text-black/50 dark:text-white/50">
                              — wanted by {need.buyer.name}
                            </span>
                          </div>
                          <span className="shrink-0 text-xs text-black/50 dark:text-white/50">
                            {Math.round(score * 100)}% match
                          </span>
                        </div>
                        <MatchReasons breakdown={breakdown} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-medium">
          Sellers who might have what you need
        </h2>
        {myNeeds.length === 0 && (
          <p className="mt-3 text-sm text-black/60 dark:text-white/60">
            Post a need first to see matching sellers.
          </p>
        )}
        <div className="mt-4 flex flex-col gap-6">
          {myNeeds.map((need) => {
            const matches = rankMatches(need, otherProducts).slice(0, 5);
            return (
              <div
                key={need.id}
                className="rounded-lg border border-black/10 p-5 dark:border-white/10"
              >
                <h3 className="font-medium">{need.title}</h3>
                <p className="text-xs text-black/50 dark:text-white/50">
                  {categoryLabel(need.category)}
                </p>
                {matches.length === 0 ? (
                  <p className="mt-3 text-sm text-black/60 dark:text-white/60">
                    No matching listings yet.
                  </p>
                ) : (
                  <ul className="mt-3 flex flex-col gap-2">
                    {matches.map(({ listing: product, score, breakdown }) => (
                      <li
                        key={product.id}
                        className="rounded-md bg-black/5 px-3 py-2 text-sm dark:bg-white/5"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-medium">{product.title}</span>{" "}
                            <span className="text-black/50 dark:text-white/50">
                              — sold by {product.seller.name}
                            </span>
                          </div>
                          <span className="shrink-0 text-xs text-black/50 dark:text-white/50">
                            {Math.round(score * 100)}% match
                          </span>
                        </div>
                        <MatchReasons breakdown={breakdown} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
