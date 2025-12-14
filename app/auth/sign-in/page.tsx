"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { GradientBg } from "@/components/ui/GradientBg";
import { Logo } from "@/components/brand/Logo";

export default function SignInPage() {
  const router = useRouter();
  const params = useSearchParams();
  const nextPath = useMemo(() => params.get("next") || "/dashboard", [params]);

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
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.push(nextPath);
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Sign in failed");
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

        <h1 className="mt-6 text-2xl font-semibold">Welcome back</h1>
        <p className="mt-2 text-sm text-white/70">
          Sign in to continue your filing and year round tax hub.
        </p>

        <form onSubmit={onSubmit} className="mt-6 grid gap-3">
          <div>
            <div className="label">Email</div>
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
          </div>
          <div>
            <div className="label">Password</div>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
          </div>

          {error && <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-white/90">{error}</div>}

          <button disabled={loading} className="btn btn-primary w-full">
            {loading ? "Signing in" : "Sign in"}
          </button>

          <div className="text-xs text-white/70">
            New here{" "}
            <Link href="/auth/sign-up" className="text-white hover:opacity-90">
              Create an account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
