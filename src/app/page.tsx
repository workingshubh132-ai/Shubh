import Link from "next/link";
import { getPlatformStats } from "@/lib/insights";

export default async function Home() {
  const stats = await getPlatformStats();

  return (
    <div className="flex flex-1 flex-col items-center px-6">
      <section className="mx-auto flex max-w-3xl flex-col items-center gap-6 py-24 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Sell anything. Find the clients who actually want it.
        </h1>
        <p className="max-w-xl text-lg text-black/70 dark:text-white/70">
          List any product or service, post what you need, and let the
          matching engine connect you. Along the way we surface which SaaS
          tools are most in demand — and by whom.
        </p>
        <div className="flex gap-3">
          <Link
            href="/signup"
            className="rounded-md bg-black px-5 py-2.5 font-medium text-white hover:bg-black/80 dark:bg-white dark:text-black dark:hover:bg-white/80"
          >
            Get started
          </Link>
          <Link
            href="/insights"
            className="rounded-md border border-black/15 px-5 py-2.5 font-medium hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
          >
            View SaaS demand insights
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-3 gap-8 text-sm text-black/60 dark:text-white/60">
          <div>
            <div className="text-2xl font-semibold text-black dark:text-white">
              {stats.productCount}
            </div>
            listings
          </div>
          <div>
            <div className="text-2xl font-semibold text-black dark:text-white">
              {stats.needCount}
            </div>
            client needs posted
          </div>
          <div>
            <div className="text-2xl font-semibold text-black dark:text-white">
              {stats.userCount}
            </div>
            members
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-4xl gap-6 pb-24 sm:grid-cols-3">
        <div className="rounded-lg border border-black/10 p-5 dark:border-white/10">
          <h2 className="font-medium">1. List or post</h2>
          <p className="mt-2 text-sm text-black/60 dark:text-white/60">
            Sellers list any product or service. Buyers post what they need,
            in any category.
          </p>
        </div>
        <div className="rounded-lg border border-black/10 p-5 dark:border-white/10">
          <h2 className="font-medium">2. Get matched</h2>
          <p className="mt-2 text-sm text-black/60 dark:text-white/60">
            Our matching engine scores listings against needs by category,
            tags, and keywords — no manual searching.
          </p>
        </div>
        <div className="rounded-lg border border-black/10 p-5 dark:border-white/10">
          <h2 className="font-medium">3. See the trends</h2>
          <p className="mt-2 text-sm text-black/60 dark:text-white/60">
            Every SaaS-related need feeds a live dashboard of which software
            categories are most wanted, and by which industries.
          </p>
        </div>
      </section>
    </div>
  );
}
