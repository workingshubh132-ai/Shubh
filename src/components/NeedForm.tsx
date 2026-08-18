"use client";

import { useActionState } from "react";
import { createNeedAction, type FormState } from "@/lib/actions/needs";
import { CATEGORIES } from "@/lib/categories";

export default function NeedForm({
  defaultIndustry,
}: {
  defaultIndustry?: string | null;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    createNeedAction,
    { error: null }
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Title</span>
        <input
          name="title"
          required
          className="rounded-md border border-black/15 bg-white px-3 py-2 dark:border-white/20 dark:bg-black"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Description</span>
        <textarea
          name="description"
          required
          rows={4}
          className="rounded-md border border-black/15 bg-white px-3 py-2 dark:border-white/20 dark:bg-black"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Category</span>
        <select
          name="category"
          required
          defaultValue=""
          className="rounded-md border border-black/15 bg-white px-3 py-2 dark:border-white/20 dark:bg-black"
        >
          <option value="" disabled>
            Select a category
          </option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
              {c.isSaas ? " (SaaS)" : ""}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Tags (comma-separated)</span>
        <input
          name="tags"
          placeholder="e.g. invoicing, small-business, automation"
          className="rounded-md border border-black/15 bg-white px-3 py-2 dark:border-white/20 dark:bg-black"
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Budget (optional)</span>
          <input
            name="budget"
            type="number"
            min="0"
            step="0.01"
            className="rounded-md border border-black/15 bg-white px-3 py-2 dark:border-white/20 dark:bg-black"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Your industry (optional)</span>
          <input
            name="industry"
            defaultValue={defaultIndustry ?? ""}
            placeholder="e.g. Retail, Healthcare, SaaS"
            className="rounded-md border border-black/15 bg-white px-3 py-2 dark:border-white/20 dark:bg-black"
          />
        </label>
      </div>
      <p className="-mt-2 text-xs text-black/50 dark:text-white/50">
        Industry powers the SaaS demand insights dashboard — it&apos;s how we
        show which industries need which tools most.
      </p>

      {state.error && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 self-start rounded-md bg-black px-4 py-2 font-medium text-white hover:bg-black/80 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-white/80"
      >
        {pending ? "Saving…" : "Post need"}
      </button>
    </form>
  );
}
