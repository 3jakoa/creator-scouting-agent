import "server-only";
import { auth } from "@/auth";

export async function currentUser() {
  if (process.env.DEMO === "1") return { name: "Jaka Slekovec", email: "demo@meetminded.com", image: null as string | null };
  const s = await auth();
  return { name: s?.user?.name ?? "Teammate", email: s?.user?.email ?? "", image: s?.user?.image ?? null };
}
