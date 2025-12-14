"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

export default function ExpenseAnalysisPage() {
  const supabase = createSupabaseBrowser();
  const [decision, setDecision] = useState<"simple" | "detailed" | null>(null);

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

      const { data: answer } = await supabase
        .from("return_answers")
        .select("value")
        .eq("return_id", ret.id)
        .eq("key", "business_expense_total")
        .single();

      const total = Number(answer?.value || 0);

      // AI-like inference rules (safe v1)
      if (total >= 2500) {
        setDecision("detailed");
      } else {
        setDecision("simple");
      }
    })();
  }, []);

  useEffect(() => {
    if (!decision) return;

    if (decision === "detailed") {
      window.location.href = "/dashboard/returns/schedule-c";
    } else {
      window.location.href = "/dashboard/returns/summary";
    }
  }, [decision]);

  return <div>Analyzing expenses…</div>;
}
