"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

export default function BusinessExpensesPage() {
  const supabase = createSupabaseBrowser();
  const [amount, setAmount] = useState("");
  const [returnId, setReturnId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;

      const year = new Date().getFullYear();
      const { data: ret } = await supabase
        .from("tax_returns")
        .select("id")
        .eq("user_id", data.user.id)
        .eq("tax_year", year)
        .single();

      setReturnId(ret.id);
    })();
  }, []);

  async function continueFlow() {
    if (!returnId) return;

    await supabase.from("return_answers").upsert({
      return_id: returnId,
      key: "business_expense_total",
      value: amount,
    });

    // Next step is AI decision
    window.location.href = "/dashboard/returns/expense-analysis";
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Business expenses</h1>
      <p className="mt-2 text-sm text-white/70">
        Include costs related to your business, content creation, or freelance work.
      </p>

      <input
        className="input mt-6"
        placeholder="Example 8000"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <button className="btn btn-primary mt-6" onClick={continueFlow}>
        Continue
      </button>
    </div>
  );
}
