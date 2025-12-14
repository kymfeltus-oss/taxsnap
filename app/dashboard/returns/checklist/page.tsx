import Link from "next/link";

export default function ChecklistPage() {
  return (
    <div>
      <div className="text-xs text-white/60">Returns</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Checklist</h1>
      <p className="mt-2 text-sm text-white/70">
        This page will show detected forms and missing items based on uploads.
      </p>

      <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
        <div className="text-sm font-semibold">Detected</div>
        <div className="mt-3 grid gap-2 text-sm">
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">W2 placeholder</div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">1099 placeholder</div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">Creator payouts placeholder</div>
        </div>

        <div className="mt-5 flex gap-3">
          <Link href="/dashboard/returns/interview" className="btn btn-primary">
            Continue to interview
          </Link>
          <Link href="/dashboard/returns" className="btn btn-ghost">
            Back
          </Link>
        </div>
      </div>
    </div>
  );
}
