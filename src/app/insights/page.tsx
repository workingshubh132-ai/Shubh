import { getSaasCategoryDemand, getSaasDemandByIndustry } from "@/lib/insights";

export default async function InsightsPage() {
  const [byCategory, byIndustry] = await Promise.all([
    getSaasCategoryDemand(),
    getSaasDemandByIndustry(),
  ]);

  const maxCount = Math.max(1, ...byCategory.map((c) => c.count));

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-semibold">SaaS Demand Insights</h1>
      <p className="mt-1 text-black/60 dark:text-white/60">
        Live, derived from every &quot;need&quot; posted on the platform under a
        SaaS category — no external data, just real demand.
      </p>

      <section className="mt-10">
        <h2 className="text-lg font-medium">Most requested SaaS categories</h2>
        {byCategory.length === 0 ? (
          <p className="mt-4 text-sm text-black/60 dark:text-white/60">
            No SaaS needs posted yet.{" "}
            <a href="/dashboard/needs/new" className="underline">
              Post one
            </a>{" "}
            to start populating this dashboard.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {byCategory.map((c) => (
              <div key={c.category} className="flex items-center gap-3">
                <div className="w-56 shrink-0 truncate text-sm">{c.label}</div>
                <div className="h-3 flex-1 rounded-full bg-black/5 dark:bg-white/10">
                  <div
                    className="h-3 rounded-full bg-black dark:bg-white"
                    style={{ width: `${(c.count / maxCount) * 100}%` }}
                  />
                </div>
                <div className="w-8 shrink-0 text-right text-sm text-black/60 dark:text-white/60">
                  {c.count}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-medium">Top SaaS need by industry</h2>
        {byIndustry.length === 0 ? (
          <p className="mt-4 text-sm text-black/60 dark:text-white/60">
            No industry-tagged SaaS needs yet.
          </p>
        ) : (
          <div className="mt-4 overflow-hidden rounded-lg border border-black/10 dark:border-white/10">
            <table className="w-full text-left text-sm">
              <thead className="bg-black/5 dark:bg-white/10">
                <tr>
                  <th className="px-4 py-2 font-medium">Industry</th>
                  <th className="px-4 py-2 font-medium">Most-wanted SaaS category</th>
                  <th className="px-4 py-2 font-medium">Requests</th>
                </tr>
              </thead>
              <tbody>
                {byIndustry.map((row) => (
                  <tr
                    key={row.industry}
                    className="border-t border-black/10 dark:border-white/10"
                  >
                    <td className="px-4 py-2">{row.industry}</td>
                    <td className="px-4 py-2">{row.topCategoryLabel}</td>
                    <td className="px-4 py-2">{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
