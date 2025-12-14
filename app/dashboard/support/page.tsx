export default function SupportPage() {
  return (
    <div>
      <div className="text-xs text-white/60">Support</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Get help</h1>
      <p className="mt-2 text-sm text-white/70">
        This is where chat support and consultation booking will live.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="text-sm font-semibold">Chat</div>
          <p className="mt-2 text-xs text-white/70">
            For account and filing questions.
          </p>
          <button className="btn btn-primary mt-4 w-full">Start chat</button>
          <div className="mt-2 text-xs text-white/50">Chat integration is a placeholder</div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="text-sm font-semibold">Consultations</div>
          <p className="mt-2 text-xs text-white/70">
            Book an EA or CPA depending on tier and availability.
          </p>
          <button className="btn btn-ghost mt-4 w-full">Book a consult</button>
          <div className="mt-2 text-xs text-white/50">Scheduling integration is a placeholder</div>
        </div>
      </div>
    </div>
  );
}
