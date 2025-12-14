"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { buildEstimate, FilingStatus } from "@/lib/engine/taxEngine";

function toNumber(v?: string | null) {
  if (!v) return 0;
  const cleaned = v.replace(/[^0-9.]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export default function ReviewPage() {
  const supabase = createSupabaseBrowser();
  const [returnId, setReturnId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const { data: ud } = await supabase.auth.getUser();
      if (!ud.user) return;
      setUserId(ud.user.id);

      const year = new Date().getFullYear();
      const { data: ret } = await supabase
        .from("tax_returns")
        .select("id")
        .eq("user_id", ud.user.id)
        .eq("tax_year", year)
        .single();

      setReturnId(ret.id);

      const { data: rr } = await supabase
        .from("return_review")
        .select("*")
        .eq("return_id", ret.id)
        .single();

      if (!rr) {
        await supabase.from("return_review").insert({
          user_id: ud.user.id,
          return_id: ret.id,
          status: "in_progress",
          locked: false,
        });
      } else {
        setLocked(!!rr.locked);
      }

      const { data: answersRows } = await supabase
        .from("return_answers")
        .select("key,value")
        .eq("return_id", ret.id)
        .eq("user_id", ud.user.id);

      const answers: Record<string, string> = {};
      (answersRows || []).forEach((r: any) => (answers[r.key] = r.value || ""));

      const filingStatus = (answers.filing_status || "Single") as FilingStatus;
      const withholding = toNumber(answers.federal_withholding);

      const { data: income } = await supabase
        .from("income_lines")
        .select("amount")
        .eq("return_id", ret.id);

      const { data: expenses } = await supabase
        .from("expense_lines")
        .select("amount")
        .eq("return_id", ret.id);

      const totalIncome =
        (income || []).reduce((s: number, r: any) => s + Number(r.amount || 0), 0) || 0;

      const totalExpenses =
        (expenses || []).reduce((s: number, r: any) => s + Number(r.amount || 0), 0) || 0;

      const est = buildEstimate({
        filingStatus,
        income: totalIncome,
        expenses: totalExpenses,
        withholding,
      });

      setSummary({
        filingStatus,
        totalIncome,
        totalExpenses,
        withholding,
        est,
      });
    })();
  }, []);

  async function lockReturn() {
    if (!returnId || !userId) return;

    await supabase
      .from("return_review")
      .upsert(
        {
          user_id: userId,
          return_id: returnId,
          status: "ready_for_review",
          locked: true,
          locked_at: new Date().toISOString(),
        },
        { onConflict: "return_id" }
      );

    setLocked(true);
  }

  if (!summary) return <div>Loading review</div>;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Review and lock</h1>
      <p className="mt-2 text-sm text-white/70">Locking prevents edits and marks it ready for filing.</p>

      <div className="mt-6 grid gap-4">
        <div className="card p-5">
          <div className="text-sm font-semibold">Filing status</div>
          <div className="mt-1 text-sm text-white/70">{summary.filingStatus}</div>
        </div>

        <div className="card p-5">
          <div className="text-sm font-semibold">Totals</div>
          <div className="mt-2 text-sm text-white/70">Income: ${summary.totalIncome.toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Expenses: ${summary.totalExpenses.toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Withholding: ${summary.withholding.toFixed(2)}</div>
        </div>

        <div className="card p-5">
          <div className="text-sm font-semibold">Estimate</div>
          <div className="mt-2 text-sm text-white/70">Taxable income: ${summary.est.taxableIncome.toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Income tax: ${summary.est.incomeTax.toFixed(2)}</div>
          <div className="mt-2 text-sm text-white/70">Self employment tax: ${summary.est.selfEmploymentTax.toFixed(2)}</div>
          <div className="mt-3 text-lg font-semibold">
            {summary.est.refundOrDue >= 0 ? "Estimated refund" : "Estimated due"}: $
            {Math.abs(summary.est.refundOrDue).toFixed(2)}
          </div>
        </div>
      </div>

      <button className="btn btn-primary mt-6" onClick={lockReturn} disabled={locked}>
        {locked ? "Locked" : "Lock and mark ready"}
      </button>
    </div>
  );
}
