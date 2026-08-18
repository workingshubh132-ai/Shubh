"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/lib/auth";

export type FormState = { error: string | null };

export async function createNeedAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const user = await requireCurrentUser();

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const tags = String(formData.get("tags") ?? "").trim();
  const budgetRaw = String(formData.get("budget") ?? "").trim();
  const industry = String(formData.get("industry") ?? "").trim() || null;

  if (!title || !description || !category) {
    return { error: "Title, description, and category are required." };
  }

  const budget = budgetRaw ? Number(budgetRaw) : null;
  if (budgetRaw && (Number.isNaN(budget) || (budget ?? 0) < 0)) {
    return { error: "Budget must be a positive number." };
  }

  await prisma.need.create({
    data: {
      buyerId: user.id,
      title,
      description,
      category,
      tags,
      budget,
      industry: industry ?? user.industry,
    },
  });

  revalidatePath("/dashboard/needs");
  redirect("/dashboard/needs");
}

export async function deleteNeedAction(formData: FormData): Promise<void> {
  const user = await requireCurrentUser();
  const id = String(formData.get("id") ?? "");

  await prisma.need.deleteMany({ where: { id, buyerId: user.id } });
  revalidatePath("/dashboard/needs");
}
