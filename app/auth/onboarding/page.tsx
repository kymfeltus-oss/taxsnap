"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { GradientBg } from "@/components/ui/GradientBg";
import { Logo } from "@/components/brand/Logo";

const personas = [
  { key: "creator", title: "Creator", note: "Brand deals, platform payouts, tips" },
  { key: "artist", title: "Artist", note: "Gigs, merch, royalties" },
  { key: "founder", title: "Founder", note: "Business income, contractor teams" },
  { key: "employee", title: "Employee", note: "W2, side income, investing" },
];

export default function OnboardingPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [persona, setPersona] = useState("creator");

  useEffect(() => {
    (async () => {
      try {
        const supabase = createSupabaseBrowser();
        const { data } = await supabase.auth.getUser();
        if (!data.user) {
          router.push("/auth/sign-in");
          return;
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  async function saveProfile() {
    setError(null);
    setSaving(true);

    try {
      const supabase = createSupabaseBrowser();
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user) throw new Error("Not signed in");

      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        display_name: displayName || user.email?.split("@")[0] || "TaxSnap user",
        persona,
      });

      if (error) throw error;

      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Could not save profile");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center px-4">
        <GradientBg />
        <div className="card p-6">Loading</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid place-items-center px-4">
      <GradientBg />
      <div className="w-full max-w-xl card p-6">
        <Logo />

        <h1 className="mt-6 text-2xl font-semibold">Set up your vibe</h1>
        <p className="mt-2 text-sm text-white/70">
          This helps TaxSnap ask only the questions that matter.
        </p>

        <div className="mt-6 grid gap-4">
          <div>
            <div className="label">Display name</div>
            <input className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name or brand name" />
          </div>

          <div className="grid gap-2">
            <div className="label">Persona</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {personas.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setPersona(p.key)}
                  className={
                    "rounded-3xl border border-white/10 bg-white/5 p-4 text-left hover:bg-white/10 transition " +
                    (persona === p.key ? "ring-1 ring-white/30" : "")
                  }
                >
                  <div className="text-sm font-semibold">{p.title}</div>
                  <div className="mt-1 text-xs text-white/70">{p.note}</div>
                </button>
              ))}
            </div>
          </div>

          {error && <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-white/90">{error}</div>}

          <button disabled={saving} onClick={saveProfile} className="btn btn-primary w-full">
            {saving ? "Saving" : "Continue to dashboard"}
          </button>
        </div>
      </div>
    </div>
  );
}
