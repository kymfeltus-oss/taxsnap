"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { GradientBg } from "@/components/ui/GradientBg";
import { Logo } from "@/components/brand/Logo";

export default function SignUpPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createSupabaseBrowser();
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;

      router.push("/auth/onboarding");
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Sign up failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-4">
      <GradientBg />
      <div className="w-full max-w-md card p-6">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/" className="text-xs text-white/70 hover:text-white">
            Back
          </Link>
        </div>

        <h1 className="mt-6 text-2xl font-semibold">Create your TaxSnap</h1>
        <p className="mt-2 text-sm text-white/70">
          Built for W2, side income, brand deals, gigs, and creator payouts.
        </p>

        <form onSubmit={onSubmit} className="mt-6 grid gap-3">
          <div>
            <div className="label">Email</div>
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
          </div>
          <div>
            <div className="label">Password</div>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" />
          </div>

          {error && <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-white/90">{error}</div>}

          <button disabled={loading} className="btn btn-primary w-full">
            {loading ? "Creating" : "Create account"}
          </button>

          <div className="text-xs text-white/70">
            Already have an account{" "}
            <Link href="/auth/sign-in" className="text-white hover:opacity-90">
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
