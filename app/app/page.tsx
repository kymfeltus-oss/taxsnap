import Link from "next/link";
import { GradientBg } from "@/components/ui/GradientBg";
import { TopNav } from "@/components/ui/TopNav";
import { ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="relative min-h-screen">
      <GradientBg />
      <div className="container-x relative">
        <TopNav />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight">Snap your docs. File fast.</h1>
            <p className="mt-4 text-sm text-white/70">
              Built for W2 employees and creators. Upload docs, answer a few questions, then see an estimate and next steps.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/auth/sign-up" className="btn btn-primary">Start <ArrowRight className="ml-2 h-4 w-4" /></Link>
              <Link href="/dashboard" className="btn btn-ghost">Dashboard</Link>
            </div>
          </div>
          <div className="card p-6">
            <div className="text-sm font-semibold">V1 flow</div>
            <div className="mt-4 grid gap-2 text-sm text-white/70">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">Upload documents</div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">Interview</div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">Estimate</div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">Choose plan</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
