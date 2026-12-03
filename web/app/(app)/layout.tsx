import Sidebar from "@/components/Sidebar";
import { currentUser } from "@/lib/session";
import { isDemo, listCreators } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, fresh] = await Promise.all([currentUser(), listCreators({ status: "new" })]);
  return (
    <div className="md:grid md:grid-cols-[230px_1fr]">
      <Sidebar user={user} newCount={fresh.length} demo={isDemo()} />
      <main className="min-w-0 pb-24 md:py-2 md:pr-2 md:pb-2">
        <div className="min-h-[calc(100vh-16px)] rounded-xl border border-line bg-surface px-5 py-8 md:px-10 md:py-10">
          <div className="mx-auto max-w-[1024px]">{children}</div>
        </div>
      </main>
    </div>
  );
}
