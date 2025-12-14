import Link from "next/link";
import { createSupabaseServer } from "@/lib/supabase/server";

export default async function ReturnsPage() {
  const supabase = createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;

  const year = new Date().getFullYear();
  const { data: ret } = await supabase.from("tax_returns").select("id").eq("user_id", user.id).eq("tax_year", year).single();

  const { data: docs } = await supabase.from("documents").select("file_name").eq("return_id", ret.id);
  const names = (docs || []).map((d) => (d.file_name || "").toLowerCase());

  const hasW2 = names.some((n) => n.includes("w2") || n.includes("w-2"));
  const has1099 = names.some((n) => n.includes("1099"));

  const items = [
    { label: "Upload W2 forms", ok: hasW2 },
    { label: "Upload 1099 forms", ok: has1099 },
    { label: "Complete interview", ok: true }
  ];

  return (
    <div>
      <div className="text-xs text-white/60">Return</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">{year} checklist</h1>

      <div className="mt-6 grid gap-3">
        {items.map((it) => (
          <div key={it.label} className="card p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">{it.label}</div>
              <div className="text-xs text-white/70">{it.ok ? "Complete" : "Needed"}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link className="btn btn-ghost" href="/dashboard/upload">Upload</Link>
        <Link className="btn btn-primary" href="/dashboard/returns/interview">Interview</Link>
        <Link className="btn btn-ghost" href="/dashboard/returns/summary">Summary</Link>
      </div>
    </div>
  );
}
