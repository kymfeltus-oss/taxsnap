import Link from "next/link";

const memberships = [
  { name: "Starter", price: "$15", note: "Vault and organizer", perks: ["Uploads", "Organizer", "Reminders"] },
  { name: "Pro", price: "$30", note: "Creators and side income", perks: ["Everything in Starter", "Quarterly estimates", "Priority support"] },
  { name: "Premium", price: "$79", note: "Review options", perks: ["Everything in Pro", "Review add on", "Consult booking"] },
];

const filing = [
  { name: "Self service filing", price: "$0 to low fee", note: "You review and submit", perks: ["AI guided", "Built in checks"] },
  { name: "Assisted filing", price: "Add on", note: "Human review", perks: ["Review for completeness", "Higher confidence"] },
  { name: "Premium filing", price: "Add on", note: "Pro sign off options", perks: ["CPA or EA review", "Audit defense add on"] },
];

export default function PlansPage() {
  return (
    <div>
      <div className="text-xs text-white/60">Plans</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Membership and filing tiers</h1>
      <p className="mt-2 text-sm text-white/70">
        Pick a membership for year round value. Choose filing tier per return.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {memberships.map((p) => (
          <div key={p.name} className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="text-sm font-semibold">{p.name}</div>
            <div className="mt-3 text-3xl font-semibold">{p.price}<span className="text-sm text-white/60"> per month</span></div>
            <div className="mt-2 text-xs text-white/70">{p.note}</div>
            <div className="mt-4 grid gap-2">
              {p.perks.map((x) => (
                <div key={x} className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm">
                  {x}
                </div>
              ))}
            </div>
            <Link href="#" className="btn btn-primary mt-6 w-full">
              Select {p.name}
            </Link>
            <div className="mt-2 text-xs text-white/50">Checkout integration is a placeholder</div>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
        <div className="text-sm font-semibold">Filing tiers</div>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {filing.map((f) => (
            <div key={f.name} className="rounded-3xl border border-white/10 bg-black/20 p-5">
              <div className="text-sm font-semibold">{f.name}</div>
              <div className="mt-2 text-sm text-white/70">{f.note}</div>
              <div className="mt-3 text-xs text-white/60">{f.price}</div>
              <div className="mt-4 grid gap-2">
                {f.perks.map((x) => (
                  <div key={x} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
                    {x}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
