export function Logo({ size = 24 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="rounded-2xl bg-white text-black font-black grid place-items-center"
        style={{ width: size, height: size }}
      >
        TS
      </div>
      <div className="font-semibold tracking-tight">TaxSnap</div>
    </div>
  );
}
