import Link from "next/link";
import { requireCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { categoryLabel } from "@/lib/categories";
import { deleteProductAction } from "@/lib/actions/products";

export default async function ProductsPage() {
  const user = await requireCurrentUser();
  const products = await prisma.product.findMany({
    where: { sellerId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your listings</h1>
        <Link
          href="/dashboard/products/new"
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/80"
        >
          + List a product or service
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="mt-8 text-black/60 dark:text-white/60">
          You haven&apos;t listed anything yet.
        </p>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {products.map((p) => (
            <li
              key={p.id}
              className="rounded-lg border border-black/10 p-5 dark:border-white/10"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-medium">{p.title}</h2>
                  <p className="mt-1 text-sm text-black/60 dark:text-white/60">
                    {p.description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-black/50 dark:text-white/50">
                    <span className="rounded-full bg-black/5 px-2 py-0.5 dark:bg-white/10">
                      {categoryLabel(p.category)}
                    </span>
                    {p.price != null && (
                      <span className="rounded-full bg-black/5 px-2 py-0.5 dark:bg-white/10">
                        ${p.price}
                      </span>
                    )}
                    {p.location && (
                      <span className="rounded-full bg-black/5 px-2 py-0.5 dark:bg-white/10">
                        {p.location}
                      </span>
                    )}
                  </div>
                </div>
                <form action={deleteProductAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <button
                    type="submit"
                    className="text-sm text-red-600 hover:underline dark:text-red-400"
                  >
                    Delete
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
