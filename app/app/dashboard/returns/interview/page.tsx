"use client";
import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { buildEstimate, parseMoney, FilingStatus } from "@/lib/engine/taxEngine";

function toStatus(v: string): FilingStatus {
  if (v === "Married filing jointly") return "Married filing jointly";
  if (v === "Head of household") return "Head of household";
  return "Single";
}

export default function InterviewPage() {
  const supabase = useMemo(() => createSupabaseBrowser(), []);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [returnId, setReturnId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({
    filing_status: "Single",
    total_income: "",
    business_income: "",
    expense_amount: "",
    federal_withholding: "",
    has_self_employment: "No"
  });
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) { window.location.href = "/auth/sign-in"; return; }
      setUserId(user.id);

      const year = new Date().getFullYear();
      const { data: ret } = await supabase.from("tax_returns").select("id").eq("user_id", user.id).eq("tax_year", year).single();
      setReturnId(ret.id);

      const { data: saved } = await supabase.from("return_answers").select("key,value").eq("return_id", ret.id).eq("user_id", user.id);
      const map = { ...answers } as Record<string, string>;
      (saved || []).forEach((r: any) => { map[r.key] = r.value || ""; });
      setAnswers(map);
      setLoading(false);
    })();
  }, [supabase]);

  function setA(key: string, value: string) { setAnswers((p) => ({ ...p, [key]: value })); }

  async function saveAll() {
    if (!userId || !returnId) return;
    setSaving(true);
    setMsg(null);

    const rows = Object.entries(answers).map(([key, value]) => ({ user_id: userId, return_id: returnId, key, value }));
    const { error: upErr } = await supabase.from("return_answers").upsert(rows, { onConflict: "return_id,key" });
    if (upErr) { setMsg(upErr.message); setSaving(false); return; }

    const totalIncome = parseMoney(answers.total_income);
    const businessIncome = parseMoney(answers.business_income);
    const expenses = parseMoney(answers.expense_amount);
    const withholding = parseMoney(answers.federal_withholding);
    const hasSE = (answers.has_self_employment || "").toLowerCase().startsWith("y");
    const filingStatus = toStatus(answers.filing_status);

    await supabase.from("income_lines").delete().eq("return_id", returnId).eq("user_id", userId);
    await supabase.from("expense_lines").delete().eq("return_id", returnId).eq("user_id", userId);

    if (totalIncome || businessIncome) {
      await supabase.from("income_lines").insert([
        { user_id: userId, return_id: returnId, source: "Estimated total income", category: "general", amount: totalIncome },
        { user_id: userId, return_id: returnId, source: "Business and creator income", category: "business", amount: businessIncome }
      ]);
    }
    if (expenses) await supabase.from("expense_lines").insert({ user_id: userId, return_id: returnId, category: "general", amount: expenses });

    const estimate = buildEstimate({
      filingStatus,
      totalIncome: totalIncome + businessIncome,
      totalExpenses: expenses,
      federalWithholding: withholding,
      hasSelfEmployment: hasSE
    });

    await supabase.from("return_calculations").insert({
      user_id: userId,
      return_id: returnId,
      tax_year: new Date().getFullYear(),
      filing_status: filingStatus,
      total_income: totalIncome + businessIncome,
      total_expenses: expenses,
      adjusted_income: estimate.adjustedIncome,
      standard_deduction: estimate.standardDeduction,
      taxable_income: estimate.taxableIncome,
      income_tax_estimate: estimate.incomeTaxEstimate,
      self_employment_tax_estimate: estimate.selfEmploymentTaxEstimate,
      total_tax_estimate: estimate.totalTaxEstimate,
      federal_withholding: withholding,
      refund_or_due: estimate.refundOrDue
    });

    setMsg("Saved");
    setSaving(false);
    setTimeout(() => setMsg(null), 1500);
  }

  if (loading) return <div className="text-sm text-white/60">Loading</div>;

  return (
    <div>
      <div className="text-xs text-white/60">Interview</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Questions</h1>

      <div className="mt-6 grid gap-4">
        <div className="card p-5">
          <div className="text-sm font-semibold">Filing status</div>
          <select className="input mt-3" value={answers.filing_status} onChange={(e) => setA("filing_status", e.target.value)}>
            <option>Single</option>
            <option>Married filing jointly</option>
            <option>Head of household</option>
          </select>
        </div>

        <div className="card p-5">
          <div className="text-sm font-semibold">W2 and other income</div>
          <input className="input mt-3" placeholder="Example 85000" value={answers.total_income} onChange={(e) => setA("total_income", e.target.value)} />
        </div>

        <div className="card p-5">
          <div className="text-sm font-semibold">Creator and business income</div>
          <input className="input mt-3" placeholder="Example 22000" value={answers.business_income} onChange={(e) => setA("business_income", e.target.value)} />
        </div>

        <div className="card p-5">
          <div className="text-sm font-semibold">Business expenses</div>
          <input className="input mt-3" placeholder="Example 8000" value={answers.expense_amount} onChange={(e) => setA("expense_amount", e.target.value)} />
        </div>

        <div className="card p-5">
          <div className="text-sm font-semibold">Federal withholding</div>
          <input className="input mt-3" placeholder="Example 9000" value={answers.federal_withholding} onChange={(e) => setA("federal_withholding", e.target.value)} />
        </div>

        <div className="card p-5">
          <div className="text-sm font-semibold">Self employment income</div>
          <select className="input mt-3" value={answers.has_self_employment} onChange={(e) => setA("has_self_employment", e.target.value)}>
            <option>No</option>
            <option>Yes</option>
          </select>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button className="btn btn-ghost" onClick={saveAll} disabled={saving}>{saving ? "Saving" : "Save"}</button>
        <div className="text-xs text-white/60">{msg || " "}</div>
        <button className="btn btn-primary" onClick={async () => { await saveAll(); window.location.href = "/dashboard/returns/summary"; }} disabled={saving}>Continue</button>
      </div>
    </div>
  );
}
