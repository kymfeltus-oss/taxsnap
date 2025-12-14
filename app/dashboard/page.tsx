import Link from "next/link";
import { createSupabaseServer } from "@/lib/supabase/server";

export default async function DashboardHome() {
  const supabase = createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;

  const year = new Date().getFullYear();
  let { data: taxReturn } = await supabase.from("tax_returns").select("id,status").eq("user_id", user.id).eq("tax_year", year).maybeSingle();
  if (!taxReturn) {
    const { data: created } = await supabase.from("tax_returns").insert({ user_id: user.id, tax_year: year, status: "draft" }).select().single();
    taxReturn = created;
  }

  return (
    <div>
      <div className="text-xs text-white/60">Dashboard</div>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">{year} return</h1>
      <p className="mt-2 text-sm text-white/70">Status {taxReturn.status}</p>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="card p-5">
          <div className="text-sm font-semibold">Upload documents</div>
          <Link href="/dashboard/upload" className="btn btn-primary mt-4 w-full">Upload</Link>
        </div>
        <div className="card p-5">
          <div className="text-sm font-semibold">Interview</div>
          <Link href="/dashboard/returns/interview" className="btn btn-ghost mt-4 w-full">Start</Link>
        </div>
        <div className="card p-5">
          <div className="text-sm font-semibold">Estimate</div>
          <Link href="/dashboard/returns/summary" className="btn btn-ghost mt-4 w-full">View</Link>
        </div>
      </div>
    </div>
  );
}
