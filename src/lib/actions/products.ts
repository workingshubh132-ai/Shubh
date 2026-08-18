"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/lib/auth";

export type FormState = { error: string | null };

export async function createProductAction(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const user = await requireCurrentUser();

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const tags = String(formData.get("tags") ?? "").trim();
  const priceRaw = String(formData.get("price") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim() || null;

  if (!title || !description || !category) {
    return { error: "Title, description, and category are required." };
  }

  const price = priceRaw ? Number(priceRaw) : null;
  if (priceRaw && (Number.isNaN(price) || (price ?? 0) < 0)) {
    return { error: "Price must be a positive number." };
  }

  await prisma.product.create({
    data: {
      sellerId: user.id,
      title,
      description,
      category,
      tags,
      price,
      location,
    },
  });

  revalidatePath("/dashboard/products");
  redirect("/dashboard/products");
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  const user = await requireCurrentUser();
  const id = String(formData.get("id") ?? "");

  await prisma.product.deleteMany({ where: { id, sellerId: user.id } });
  revalidatePath("/dashboard/products");
}
