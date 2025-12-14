"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

export default function DeductionsPage() {
  const supabase = createSupabaseBrowser();
  const [returnId, setReturnId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [cats, setCats] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [selected, setSelected] = useState<Record<string, string>>({});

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

      const { data: c } = await supabase.from("deduction_categories").select("*").order("label");
      setCats(c || []);

      const { data: e } = await supabase
        .from("expense_lines")
        .select("id,category,amount,created_at")
        .eq("return_id", ret.id)
        .order("created_at", { ascending: false });

      setExpenses(e || []);
    })();
  }, []);

  async function save() {
    if (!returnId || !userId) return;

    const rows = Object.entries(selected).map(([expenseId, code]) => ({
      user_id: userId,
      return_id: returnId,
      expense_line_id: expenseId,
      category_code: code,
    }));

    if (rows.length) {
      await supabase.from("expense_category_map").upsert(rows, { onConflict: "expense_line_id" });
    }

    window.location.href = "/dashboard/returns/review";
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Categorize deductions</h1>
      <p className="mt-2 text-sm text-white/70">This helps fill Schedule C correctly.</p>

      <div className="mt-6 grid gap-4">
        {expenses.map((e) => (
          <div key={e.id} className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="text-sm font-medium">{e.category || "Expense"}</div>
            <div className="mt-1 text-sm text-white/70">${Number(e.amount || 0).toFixed(2)}</div>

            <select
              className="input mt-3"
              value={selected[e.id] || "other"}
              onChange={(ev) => setSelected((p) => ({ ...p, [e.id]: ev.target.value }))}
            >
              {cats.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <button className="btn btn-primary mt-6" onClick={save}>
        Save and continue
      </button>
    </div>
  );
}
