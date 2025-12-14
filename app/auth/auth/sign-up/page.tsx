"use client";
import { useMemo, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

export default function SignUpPage() {
  const supabase = useMemo(() => createSupabaseBrowser(), []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) return setError(error.message);
    window.location.href = "/onboarding";
  }

  return (
    <div className="card p-6">
      <h1 className="text-2xl font-semibold">Create account</h1>
      <form onSubmit={onSubmit} className="mt-6 grid gap-3">
        <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <div className="text-sm text-white/70">{error}</div>}
        <button className="btn btn-primary" disabled={loading}>{loading ? "Creating" : "Create"}</button>
      </form>
    </div>
  );
}
