"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

function n(v: string) {
  const cleaned = (v || "").toString().replace(/[^0-9.]/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export default function Form1099NecPage() {
  const supabase = createSupabaseBrowser();
  const [returnId, setReturnId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const [payerName, setPayerName] = useState("");
  const [payerTin, setPayerTin] = useState("");
  const [comp, setComp] = useState("");
  const [fedWh, setFedWh] = useState("");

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
    })();
  }, []);

  async function add1099() {
    if (!returnId || !userId) return;

    const row = {
      user_id: userId,
      return_id: returnId,
      payer_name: payerName,
      payer_tin: payerTin,
      nonemployee_comp: n(comp),
      federal_withholding: n(fedWh),
    };

    await supabase.from("form_1099_nec").insert(row);

    if (row.nonemployee_comp) {
      await supabase.from("income_lines").insert({
        user_id: userId,
        return_id: returnId,
        source: "1099 NEC nonemployee compensation",
        amount: row.nonemployee_comp,
      });
    }

    if (row.federal_withholding) {
      await supabase.from("return_answers").upsert(
        {
          user_id: userId,
          return_id: returnId,
          key: "federal_withholding",
          value: String(row.federal_withholding),
        },
        { onConflict: "return_id,key" }
      );
    }

    window.location.href = "/dashboard/returns/deductions";
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">1099 NEC</h1>
      <p className="mt-2 text-sm text-white/70">Enter the key values or upload and we will extract later.</p>

      <div className="mt-6 grid gap-4">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-medium">Payer name</div>
          <input className="input mt-3" value={payerName} onChange={(e) => setPayerName(e.target.value)} />
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-medium">Payer TIN</div>
          <input className="input mt-3" placeholder="Example 12 3456789" value={payerTin} onChange={(e) => setPayerTin(e.target.value)} />
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-medium">Nonemployee compensation</div>
          <input className="input mt-3" placeholder="Example 12000" value={comp} onChange={(e) => setComp(e.target.value)} />
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <div className="text-sm font-medium">Federal withholding</div>
          <input className="input mt-3" placeholder="Example 600" value={fedWh} onChange={(e) => setFedWh(e.target.value)} />
        </div>
      </div>

      <button className="btn btn-primary mt-6" onClick={add1099}>
        Save and continue
      </button>
    </div>
  );
}
