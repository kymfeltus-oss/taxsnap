"use client";
import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

const plans = [
  { id: "free", name: "Free", price: "$0", includes: ["Upload docs", "Checklist", "Estimate"] },
  { id: "plus", name: "Plus", price: "$19 monthly", includes: ["Year round support", "Creator focus", "Priority"] },
  { id: "file_basic", name: "File Basic", price: "$49 per return", includes: ["Filing tier placeholder", "Basic review placeholder"] },
  { id: "file_premium", name: "File Premium", price: "$149 per return", includes: ["Human review placeholder", "Export placeholder"] }
];

export default function BillingPage() {
  const supabase = useMemo(() => createSupabaseBrowser(), []);
  const [current, setCurrent] = useState("free");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      const { data: sub } = await supabase.from("subscriptions").select("plan").eq("user_id", data.user.id).maybeSingle();
      if (sub?.plan) setCurrent(sub.plan);
    })();
  }, [supabase]);

  async function choose(plan: string) {
    setSaving(true);
    setMsg(null);
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) return;
    const { error } = await supabase.from("subscriptions").upsert({ user_id: user.id, plan, status: "active" });
    setSaving(false);
    if (error) return setMsg(error.message);
    setCurrent(plan);
    setMsg("Saved");
    setTimeout(() => setMsg(null), 1500);
  }

  return (
    <div>
      <div className="text-xs text-white/60">Plans</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Membership and filing tiers</h1>
      {msg && <div className="mt-4 card p-4 text-sm text-white/70">{msg}</div>}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {plans.map((p) => (
          <div key={p.id} className="card p-6">
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold">{p.name}</div>
              <div className="text-sm text-white/70">{p.price}</div>
            </div>
            <div className="mt-4 grid gap-2 text-sm text-white/70">
              {p.includes.map((t) => <div key={t}>{t}</div>)}
            </div>
            <button className={p.id === current ? "btn btn-primary mt-5 w-full" : "btn btn-ghost mt-5 w-full"} onClick={() => choose(p.id)} disabled={saving}>
              {p.id === current ? "Selected" : "Choose"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
