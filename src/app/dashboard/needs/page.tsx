import Link from "next/link";
import { requireCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { categoryLabel } from "@/lib/categories";
import { deleteNeedAction } from "@/lib/actions/needs";

export default async function NeedsPage() {
  const user = await requireCurrentUser();
  const needs = await prisma.need.findMany({
    where: { buyerId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your posted needs</h1>
        <Link
          href="/dashboard/needs/new"
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/80"
        >
          + Post a need
        </Link>
      </div>

      {needs.length === 0 ? (
        <p className="mt-8 text-black/60 dark:text-white/60">
          You haven&apos;t posted anything you need yet.
        </p>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {needs.map((n) => (
            <li
              key={n.id}
              className="rounded-lg border border-black/10 p-5 dark:border-white/10"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-medium">{n.title}</h2>
                  <p className="mt-1 text-sm text-black/60 dark:text-white/60">
                    {n.description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-black/50 dark:text-white/50">
                    <span className="rounded-full bg-black/5 px-2 py-0.5 dark:bg-white/10">
                      {categoryLabel(n.category)}
                    </span>
                    {n.budget != null && (
                      <span className="rounded-full bg-black/5 px-2 py-0.5 dark:bg-white/10">
                        Budget: ${n.budget}
                      </span>
                    )}
                    {n.industry && (
                      <span className="rounded-full bg-black/5 px-2 py-0.5 dark:bg-white/10">
                        {n.industry}
                      </span>
                    )}
                  </div>
                </div>
                <form action={deleteNeedAction}>
                  <input type="hidden" name="id" value={n.id} />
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
