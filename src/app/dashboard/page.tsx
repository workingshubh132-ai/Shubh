import Link from "next/link";
import { requireCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function DashboardPage() {
  const user = await requireCurrentUser();

  const [productCount, needCount] = await Promise.all([
    prisma.product.count({ where: { sellerId: user.id } }),
    prisma.need.count({ where: { buyerId: user.id } }),
  ]);

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
      <p className="mt-1 text-black/60 dark:text-white/60">
        Manage what you sell, what you need, and see who you match with.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link
          href="/dashboard/products"
          className="rounded-lg border border-black/10 p-5 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5"
        >
          <div className="text-2xl font-semibold">{productCount}</div>
          <div className="text-sm text-black/60 dark:text-white/60">
            Your listings
          </div>
        </Link>
        <Link
          href="/dashboard/needs"
          className="rounded-lg border border-black/10 p-5 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5"
        >
          <div className="text-2xl font-semibold">{needCount}</div>
          <div className="text-sm text-black/60 dark:text-white/60">
            Your posted needs
          </div>
        </Link>
        <Link
          href="/dashboard/matches"
          className="rounded-lg border border-black/10 p-5 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5"
        >
          <div className="text-2xl font-semibold">View</div>
          <div className="text-sm text-black/60 dark:text-white/60">
            Your matches
          </div>
        </Link>
      </div>
    </div>
  );
}
