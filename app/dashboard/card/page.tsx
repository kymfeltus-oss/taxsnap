import { CreditCard, Sparkles, Wallet } from "lucide-react";

export default function CardPage() {
  return (
    <div>
      <div className="text-xs text-white/60">TaxSnap Card</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Refunds on your card</h1>
      <p className="mt-2 text-sm text-white/70">
        This screen is the product story. Card issuing and refund advances require a partner bank and compliance setup.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <CreditCard className="h-4 w-4" />
            Instant load
          </div>
          <p className="mt-2 text-xs text-white/70">
            Load refunds to a virtual or physical debit card.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Wallet className="h-4 w-4" />
            Refund advance
          </div>
          <p className="mt-2 text-xs text-white/70">
            Eligibility scoring and partner underwriting. Delivered fast if approved.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4" />
            Creator perks
          </div>
          <p className="mt-2 text-xs text-white/70">
            Track payouts, set aside taxes, and manage expenses in one place.
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
        <div className="text-sm font-semibold">Coming soon</div>
        <div className="mt-3 grid gap-2 text-sm text-white/80">
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            Card application and identity verification
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            Refund delivery preferences inside filing flow
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            Advance offers and fee disclosures
          </div>
        </div>
      </div>
    </div>
  );
}
