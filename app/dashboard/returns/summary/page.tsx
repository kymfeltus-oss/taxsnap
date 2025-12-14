import { createSupabaseServer } from "@/lib/supabase/server";

function toNumber(v?: string | null) {
  if (!v) return 0;
  const cleaned = v.replace(/[^0-9.]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function getStandardDeduction(status: string) {
  const s = (status || "").toLowerCase();

  // Simple v1 defaults
  if (s.includes("married")) return 27700;
  if (s.includes("head")) return 20800;
  return 13850;
}

export default async function SummaryPage() {
  const supabase = createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;

  const year = new Date().getFullYear();

  const { data: ret } = await supabase
    .from("tax_returns")
    .select("id")
    .eq("user_id", user.id)
    .eq("tax_year", year)
    .single();

  const { data: income } = await supabase
    .from("income_lines")
    .select("amount")
    .eq("return_id", ret.id);

  const { data: expenses } = await supabase
    .from("expense_lines")
    .select("amount")
    .eq("return_id", ret.id);

  const { data: answersRows } = await supabase
    .from("return_answers")
    .select("key,value")
    .eq("return_id", ret.id)
    .eq("user_id", user.id);

  const answers: Record<string, string> = {};
  (answersRows || []).forEach((r: any) => (answers[r.key] = r.value || ""));

  const filingStatus = answers.filing_status || "Single";
  const standardDeduction = getStandardDeduction(filingStatus);
  const withholding = toNumber(answers.federal_withholding);

  const totalIncome =
    (income || []).reduce((sum: number, r: any) => sum + Number(r.amount || 0), 0) || 0;

  const totalExpenses =
    (expenses || []).reduce((sum: number, r: any) => sum + Number(r.amount || 0), 0) || 0;

  // For v1, treat expenses as reducing income for an estimated view
  const adjustedIncome = Math.max(0, totalIncome - totalExpenses);
  const taxableIncome = Math.max(0, adjustedIncome - standardDeduction);

  // Simplified v1 tax estimate, not a full bracket engine
  const estimatedIncomeTax = taxableIncome * 0.12;

  const totalEstimatedTax = estimatedIncomeTax;

  const refundOrDue = withholding - totalEstimatedTax;

  return (
    <div>
      <div className="text-xs text-white/60">Return summary</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">{year} Estimated Return</h1>

      <div className="mt-6 grid gap-4">
        <div className="card p-5">
          <div className="text-sm font-semibold">Filing status</div>
          <div className="mt-1 text-sm text-white/70">{filingStatus}</div>
        </div>

        <div className="card p-5">
          <div className="text-sm font-semibold">Income and deductions</div>
          <div className="mt-2 text-sm text-white/70">Total income: ${totalIncome.toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Expenses: ${totalExpenses.toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Adjusted income: ${adjustedIncome.toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Standard deduction: ${standardDeduction.toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Taxable income: ${taxableIncome.toFixed(2)}</div>
        </div>

        <div className="card p-5">
          <div className="text-sm font-semibold">Estimated tax</div>
          <div className="mt-2 text-sm text-white/70">Estimated income tax: ${estimatedIncomeTax.toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Federal withholding: ${withholding.toFixed(2)}</div>

          <div className="mt-4 text-lg font-semibold">
            {refundOrDue >= 0 ? "Estimated refund" : "Estimated amount due"}: $
            {Math.abs(refundOrDue).toFixed(2)}
          </div>

          <div className="mt-2 text-xs text-white/60">
            This is a simplified estimate. Next we add self employment tax for creator and 1099 income.
          </div>
        </div>
      </div>
    </div>
  );
}
