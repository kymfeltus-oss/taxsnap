import Link from "next/link";
import { createSupabaseServer } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return (
      <div className="container-x py-10">
        <div className="card p-6">
          <div className="text-sm text-white/70">Please sign in</div>
          <Link href="/auth/sign-in" className="btn btn-primary mt-4">Sign in</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-x py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="text-sm font-semibold tracking-tight">TaxSnap</Link>
        <div className="flex flex-wrap gap-2">
          <Link className="btn btn-ghost px-3 py-2" href="/dashboard">Home</Link>
          <Link className="btn btn-ghost px-3 py-2" href="/dashboard/upload">Upload</Link>
          <Link className="btn btn-ghost px-3 py-2" href="/dashboard/returns">Return</Link>
          <Link className="btn btn-ghost px-3 py-2" href="/dashboard/billing">Plans</Link>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </div>
  );
}
