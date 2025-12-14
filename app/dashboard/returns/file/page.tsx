import Link from "next/link";

export default function FilePage() {
  return (
    <div>
      <div className="text-xs text-white/60">Returns</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">File</h1>
      <p className="mt-2 text-sm text-white/70">
        This page will handle signatures, tier selection, refund delivery, and e file submission.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {[
          ["Self service", "You review and submit", "Best for simple returns"],
          ["Assisted", "Human review add on", "Best for creators and side income"],
          ["Premium", "Pro sign off options", "Best for complex situations"],
        ].map(([t, s, n]) => (
          <div key={t} className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="text-sm font-semibold">{t}</div>
            <div className="mt-2 text-sm text-white/70">{s}</div>
            <div className="mt-3 text-xs text-white/60">{n}</div>
            <button className="btn btn-primary mt-6 w-full">Select {t}</button>
            <div className="mt-2 text-xs text-white/50">Checkout and e file are placeholders</div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex gap-3">
        <Link href="/dashboard/returns" className="btn btn-ghost">Back</Link>
      </div>
    </div>
  );
}
