"use server";
import { revalidatePath } from "next/cache";
import { setStatus } from "@/lib/data";
import { STATUSES, BRANDS, type BrandSlug, type Status } from "@/lib/brands";
import { auth } from "@/auth";

export async function updateStatus(form: FormData) {
  if (process.env.DEMO !== "1" && !(await auth())) throw new Error("Sign in first");
  const brand = String(form.get("brand")) as BrandSlug;
  const key = String(form.get("key"));
  const status = String(form.get("status")) as Status;
  if (!BRANDS.some((b) => b.slug === brand) || !STATUSES.some((s) => s.key === status)) throw new Error("Bad input");
  await setStatus(brand, key, status);
  revalidatePath("/", "layout");
}
