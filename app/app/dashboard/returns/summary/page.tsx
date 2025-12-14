import Link from "next/link";
import { createSupabaseServer } from "@/lib/supabase/server";

export default async function SummaryPage() {
  const supabase = createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;

  const year = new Date().getFullYear();
  const { data: ret } = await supabase.from("tax_returns").select("id").eq("user_id", user.id).eq("tax_year", year).single();

  const { data: calc } = await supabase
    .from("return_calculations")
    .select("*")
    .eq("return_id", ret.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!calc) {
    return (
      <div className="card p-6">
        <div className="text-sm text-white/70">No estimate yet</div>
        <Link className="btn btn-primary mt-4" href="/dashboard/returns/interview">Start interview</Link>
      </div>
    );
  }

  const refundOrDue = Number(calc.refund_or_due || 0);

  return (
    <div>
      <div className="text-xs text-white/60">Summary</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">{year} estimate</h1>

      <div className="mt-6 grid gap-4">
        <div className="card p-6">
          <div className="text-sm font-semibold">{refundOrDue >= 0 ? "Estimated refund" : "Estimated amount due"}</div>
          <div className="mt-2 text-3xl font-semibold">${Math.abs(refundOrDue).toFixed(2)}</div>
        </div>

        <div className="card p-6">
          <div className="text-sm font-semibold">Inputs</div>
          <div className="mt-3 text-sm text-white/70">Filing status {calc.filing_status}</div>
          <div className="mt-2 text-sm text-white/70">Total income ${Number(calc.total_income || 0).toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Expenses ${Number(calc.total_expenses || 0).toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Withholding ${Number(calc.federal_withholding || 0).toFixed(2)}</div>
        </div>

        <div className="card p-6">
          <div className="text-sm font-semibold">Tax breakdown</div>
          <div className="mt-3 text-sm text-white/70">Adjusted income ${Number(calc.adjusted_income || 0).toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Standard deduction ${Number(calc.standard_deduction || 0).toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Taxable income ${Number(calc.taxable_income || 0).toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Income tax ${Number(calc.income_tax_estimate || 0).toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Self employment tax ${Number(calc.self_employment_tax_estimate || 0).toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Total tax ${Number(calc.total_tax_estimate || 0).toFixed(2)}</div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link className="btn btn-ghost" href="/dashboard/returns/interview">Edit interview</Link>
          <Link className="btn btn-ghost" href="/dashboard/upload">Upload</Link>
          <Link className="btn btn-primary" href="/dashboard/billing">Plans</Link>
        </div>
      </div>
    </div>
  );
}
