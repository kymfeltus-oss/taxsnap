"use client";

import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export default function InterviewPage() {
  const supabase = useMemo(() => createSupabaseBrowser(), []);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [returnId, setReturnId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) return;
      setUserId(user.id);

      const year = new Date().getFullYear();
      const { data: ret } = await supabase
        .from("tax_returns")
        .select("id")
        .eq("user_id", user.id)
        .eq("tax_year", year)
        .single();

      setReturnId(ret.id);

      const { data: saved } = await supabase
        .from("return_answers")
        .select("key,value")
        .eq("return_id", ret.id)
        .eq("user_id", user.id);

      const map: Record<string, string> = {};
      (saved || []).forEach((r: any) => {
        map[r.key] = r.value || "";
      });

      if (!map.filing_status) map.filing_status = "Single";

      setAnswers(map);
      setLoading(false);
    })();
  }, [supabase]);

  function setAnswer(key: string, value: string) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  async function save() {
    if (!userId || !returnId) return;
    setSaving(true);

    await supabase.from("return_answers").upsert(
      Object.entries(answers).map(([key, value]) => ({
        user_id: userId,
        return_id: returnId,
        key,
        value,
      })),
      { onConflict: "return_id,key" }
    );

    if (answers.total_income) {
      await supabase.from("income_lines").upsert({
        user_id: userId,
        return_id: returnId,
        source: "Estimated total income",
        amount: Number(answers.total_income),
      });
    }

    if (answers.expense_amount) {
      await supabase.from("expense_lines").upsert({
        user_id: userId,
        return_id: returnId,
        category: "General business expenses",
        amount: Number(answers.expense_amount),
      });
    }

    setStatus("Saved");
    setSaving(false);
    setTimeout(() => setStatus(""), 1500);
  }

  if (loading) return <div className="text-sm text-white/60">Loading interview</div>;

  return (
    <div>
      <div className="text-xs text-white/60">Tax interview</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">A few quick questions</h1>
      <p className="mt-2 text-sm text-white/70">
        This saves to your return and updates your estimated results
      </p>

      <div className="mt-6 grid gap-4">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-medium">Filing status</div>
          <select
            className="input mt-3"
            value={answers.filing_status || "Single"}
            onChange={(e) => setAnswer("filing_status", e.target.value)}
          >
            <option value="Single">Single</option>
            <option value="Married filing jointly">Married filing jointly</option>
            <option value="Head of household">Head of household</option>
          </select>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-medium">Estimated total income</div>
          <input
            className="input mt-3"
            placeholder="Example 85000"
            value={answers.total_income || ""}
            onChange={(e) => setAnswer("total_income", e.target.value)}
          />
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-medium">Estimated business expenses</div>
          <input
            className="input mt-3"
            placeholder="Example 12000"
            value={answers.expense_amount || ""}
            onChange={(e) => setAnswer("expense_amount", e.target.value)}
          />
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-medium">Federal withholding paid in so far</div>
          <input
            className="input mt-3"
            placeholder="Example 9000"
            value={answers.federal_withholding || ""}
            onChange={(e) => setAnswer("federal_withholding", e.target.value)}
          />
          <div className="mt-2 text-xs text-white/60">
            This is used to estimate refund or balance due
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button className="btn btn-ghost" onClick={save} disabled={saving}>
          {saving ? "Saving" : "Save"}
        </button>

        <div className="text-xs text-white/60 flex items-center gap-2">
          {status ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              {status}
            </>
          ) : (
            " "
          )}
        </div>

        <button
          className="btn btn-primary"
          onClick={async () => {
            await save();
            window.location.href = "/dashboard/returns/summary";
          }}
          disabled={saving}
        >
          Continue <ArrowRight className="ml-2 h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
