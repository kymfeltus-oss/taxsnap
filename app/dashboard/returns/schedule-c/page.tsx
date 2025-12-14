"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

type Row = {
  business_name: string;
  business_code: string;
  gross_receipts: string;
  advertising: string;
  supplies: string;
  contract_labor: string;
  meals: string;
  travel: string;
  home_office: string;
  utilities: string;
  phone: string;
  insurance: string;
  rent_lease: string;
  repairs: string;
  professional_fees: string;
  other_expenses: string;
};

function n(v: string) {
  const cleaned = (v || "").toString().replace(/[^0-9.]/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export default function ScheduleCPage() {
  const supabase = createSupabaseBrowser();
  const [returnId, setReturnId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [row, setRow] = useState<Row>({
    business_name: "",
    business_code: "",
    gross_receipts: "",
    advertising: "",
    supplies: "",
    contract_labor: "",
    meals: "",
    travel: "",
    home_office: "",
    utilities: "",
    phone: "",
    insurance: "",
    rent_lease: "",
    repairs: "",
    professional_fees: "",
    other_expenses: "",
  });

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

      const { data: existing } = await supabase
        .from("schedule_c")
        .select("*")
        .eq("return_id", ret.id)
        .single();

      if (existing) {
        setRow({
          business_name: existing.business_name || "",
          business_code: existing.business_code || "",
          gross_receipts: String(existing.gross_receipts || ""),
          advertising: String(existing.advertising || ""),
          supplies: String(existing.supplies || ""),
          contract_labor: String(existing.contract_labor || ""),
          meals: String(existing.meals || ""),
          travel: String(existing.travel || ""),
          home_office: String(existing.home_office || ""),
          utilities: String(existing.utilities || ""),
          phone: String(existing.phone || ""),
          insurance: String(existing.insurance || ""),
          rent_lease: String(existing.rent_lease || ""),
          repairs: String(existing.repairs || ""),
          professional_fees: String(existing.professional_fees || ""),
          other_expenses: String(existing.other_expenses || ""),
        });
      }
    })();
  }, []);

  function setField(k: keyof Row, v: string) {
    setRow((p) => ({ ...p, [k]: v }));
  }

  async function saveAndContinue() {
    if (!returnId || !userId) return;
    setSaving(true);

    const payload = {
      user_id: userId,
      return_id: returnId,
      business_name: row.business_name,
      business_code: row.business_code,
      gross_receipts: n(row.gross_receipts),
      advertising: n(row.advertising),
      supplies: n(row.supplies),
      contract_labor: n(row.contract_labor),
      meals: n(row.meals),
      travel: n(row.travel),
      home_office: n(row.home_office),
      utilities: n(row.utilities),
      phone: n(row.phone),
      insurance: n(row.insurance),
      rent_lease: n(row.rent_lease),
      repairs: n(row.repairs),
      professional_fees: n(row.professional_fees),
      other_expenses: n(row.other_expenses),
    };

    await supabase.from("schedule_c").upsert(payload, { onConflict: "return_id" });

    const totalExpenses =
      payload.advertising +
      payload.supplies +
      payload.contract_labor +
      payload.meals +
      payload.travel +
      payload.home_office +
      payload.utilities +
      payload.phone +
      payload.insurance +
      payload.rent_lease +
      payload.repairs +
      payload.professional_fees +
      payload.other_expenses;

    const netProfit = Math.max(0, payload.gross_receipts - totalExpenses);

    await supabase.from("income_lines").insert({
      user_id: userId,
      return_id: returnId,
      source: "Schedule C net profit",
      amount: netProfit,
    });

    await supabase.from("expense_lines").insert({
      user_id: userId,
      return_id: returnId,
      category: "Schedule C total expenses",
      amount: totalExpenses,
    });

    window.location.href = "/dashboard/returns/1099-nec";
    setSaving(false);
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Business details</h1>
      <p className="mt-2 text-sm text-white/70">These build Schedule C which flows into your 1040.</p>

      <div className="mt-6 grid gap-4">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-medium">Business name</div>
          <input className="input mt-3" value={row.business_name} onChange={(e) => setField("business_name", e.target.value)} />
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-medium">Business code</div>
          <input className="input mt-3" placeholder="Example 541800" value={row.business_code} onChange={(e) => setField("business_code", e.target.value)} />
          <div className="mt-2 text-xs text-white/60">If you do not know, leave blank for now.</div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-medium">Gross receipts</div>
          <input className="input mt-3" placeholder="Example 65000" value={row.gross_receipts} onChange={(e) => setField("gross_receipts", e.target.value)} />
        </div>

        <h2 className="mt-2 text-lg font-semibold">Expenses</h2>

        {[
          ["advertising", "Advertising"],
          ["supplies", "Supplies"],
          ["contract_labor", "Contract labor"],
          ["meals", "Meals"],
          ["travel", "Travel"],
          ["home_office", "Home office"],
          ["utilities", "Utilities"],
          ["phone", "Phone"],
          ["insurance", "Insurance"],
          ["rent_lease", "Rent and lease"],
          ["repairs", "Repairs"],
          ["professional_fees", "Legal and professional"],
          ["other_expenses", "Other expenses"],
        ].map(([key, label]) => (
          <div key={key} className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="text-sm font-medium">{label}</div>
            <input
              className="input mt-3"
              placeholder="Example 800"
              value={(row as any)[key]}
              onChange={(e) => setField(key as keyof Row, e.target.value)}
            />
          </div>
        ))}
      </div>

      <button className="btn btn-primary mt-6" onClick={saveAndContinue} disabled={saving}>
        {saving ? "Saving" : "Save and continue"}
      </button>
    </div>
  );
}
