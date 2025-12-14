import Link from "next/link";
import { GradientBg } from "@/components/ui/GradientBg";
import { TopNav } from "@/components/ui/TopNav";

const plans = [
  {
    name: "Starter",
    price: "15",
    note: "Year round vault and organizer",
    items: [
      "Unlimited uploads",
      "Smart intake and checklists",
      "Estimated tax reminders",
      "Notice tracker",
    ],
  },
  {
    name: "Pro",
    price: "30",
    note: "Creators and side hustles",
    items: [
      "Everything in Starter",
      "Quarterly estimates calculator",
      "Income streams organizer",
      "Priority support",
    ],
  },
  {
    name: "Premium",
    price: "79",
    note: "Filing review and defense options",
    items: [
      "Everything in Pro",
      "Human review add on",
      "Audit defense add on",
      "Priority consult booking",
    ],
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen">
      <GradientBg />
      <TopNav />

      <section className="container-x py-14">
        <h1 className="text-4xl font-semibold tracking-tight">Plans that flex with your life</h1>
        <p className="mt-3 text-white/70">
          Subscribe for year round tax organization. Add filing and consultations when you need them.
        </p>

        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {plans.map((p) => (
            <div key={p.name} className="card p-6">
              <div className="text-sm font-semibold">{p.name}</div>
              <div className="mt-3 flex items-end gap-2">
                <div className="text-4xl font-semibold">${p.price}</div>
                <div className="text-white/60">per month</div>
              </div>
              <div className="mt-2 text-xs text-white/70">{p.note}</div>
              <div className="mt-5 grid gap-2">
                {p.items.map((x) => (
                  <div key={x} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
                    {x}
                  </div>
                ))}
              </div>
              <Link href="/auth/sign-up" className="btn btn-primary mt-6 w-full">
                Choose {p.name}
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-10 card p-6">
          <div className="text-sm font-semibold">Filing tiers</div>
          <p className="mt-2 text-xs text-white/70">
            Self service. Assisted review. Premium with pro sign off. Your dashboard will guide the best fit.
          </p>
        </div>
      </section>
    </div>
  );
}
