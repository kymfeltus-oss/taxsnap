"use client";
import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

export default function OnboardingPage() {
  const supabase = useMemo(() => createSupabaseBrowser(), []);
  const [displayName, setDisplayName] = useState("");
  const [persona, setPersona] = useState("creator");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { window.location.href = "/auth/sign-in"; return; }
      const { data: profile } = await supabase.from("profiles").select("display_name,persona").eq("id", data.user.id).maybeSingle();
      if (profile?.display_name) setDisplayName(profile.display_name);
      if (profile?.persona) setPersona(profile.persona);
      setLoading(false);
    })();
  }, [supabase]);

  async function save() {
    setSaving(true);
    setError(null);
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) return;
    const { error } = await supabase.from("profiles").upsert({ id: user.id, display_name: displayName, persona });
    setSaving(false);
    if (error) return setError(error.message);
    window.location.href = "/dashboard";
  }

  if (loading) return <div className="text-sm text-white/60">Loading</div>;

  return (
    <div className="card p-6">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <div className="mt-6 grid gap-3">
        <input className="input" placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        <select className="input" value={persona} onChange={(e) => setPersona(e.target.value)}>
          <option value="w2">W2 employee</option>
          <option value="creator">Creator or artist</option>
          <option value="gig">Gig and side hustle</option>
        </select>
        {error && <div className="text-sm text-white/70">{error}</div>}
        <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? "Saving" : "Continue"}</button>
      </div>
    </div>
  );
}
