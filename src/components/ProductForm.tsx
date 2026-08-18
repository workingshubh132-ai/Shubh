"use client";

import { useActionState } from "react";
import { createProductAction, type FormState } from "@/lib/actions/products";
import { CATEGORIES } from "@/lib/categories";

export default function ProductForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    createProductAction,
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
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Tags (comma-separated)</span>
        <input
          name="tags"
          placeholder="e.g. wireless, bluetooth, headphones"
          className="rounded-md border border-black/15 bg-white px-3 py-2 dark:border-white/20 dark:bg-black"
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Price (optional)</span>
          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            className="rounded-md border border-black/15 bg-white px-3 py-2 dark:border-white/20 dark:bg-black"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Location (optional)</span>
          <input
            name="location"
            placeholder="e.g. Remote, New York"
            className="rounded-md border border-black/15 bg-white px-3 py-2 dark:border-white/20 dark:bg-black"
          />
        </label>
      </div>

      {state.error && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 self-start rounded-md bg-black px-4 py-2 font-medium text-white hover:bg-black/80 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-white/80"
      >
        {pending ? "Saving…" : "List product"}
      </button>
    </form>
  );
}
