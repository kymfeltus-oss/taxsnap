"use client";
import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

type Doc = { id: string; file_name: string | null; file_path: string; doc_type: string | null; created_at: string; };

export default function UploadPage() {
  const supabase = useMemo(() => createSupabaseBrowser(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [returnId, setReturnId] = useState<string | null>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) { window.location.href = "/auth/sign-in"; return; }
      setUserId(user.id);
      const year = new Date().getFullYear();
      const { data: ret } = await supabase.from("tax_returns").select("id").eq("user_id", user.id).eq("tax_year", year).single();
      setReturnId(ret.id);
      await loadDocs(ret.id);
    })();
  }, [supabase]);

  async function loadDocs(retId: string) {
    const { data } = await supabase.from("documents").select("*").eq("return_id", retId).order("created_at", { ascending: false });
    setDocs((data || []) as Doc[]);
  }

  async function onPick(files: FileList | null) {
    if (!files || !userId || !returnId) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${userId}/${Date.now()}_${safeName}`;
        const { error: upErr } = await supabase.storage.from("tax-docs").upload(path, file, { contentType: file.type || "application/octet-stream" });
        if (upErr) throw upErr;
        const { error: dbErr } = await supabase.from("documents").insert({ user_id: userId, return_id: returnId, file_name: file.name, file_path: path, doc_type: "unknown" });
        if (dbErr) throw dbErr;
      }
      await loadDocs(returnId);
    } catch (e: any) {
      setError(e?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function remove(doc: Doc) {
    setError(null);
    await supabase.storage.from("tax-docs").remove([doc.file_path]);
    await supabase.from("documents").delete().eq("id", doc.id);
    if (returnId) await loadDocs(returnId);
  }

  return (
    <div>
      <div className="text-xs text-white/60">Documents</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Upload your tax docs</h1>

      <label className="mt-6 block cursor-pointer rounded-3xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition">
        <div className="text-sm font-semibold">Click to choose files</div>
        <input type="file" className="hidden" multiple disabled={uploading} onChange={(e) => onPick(e.target.files)} />
        <div className="mt-2 text-xs text-white/60">{uploading ? "Uploading" : "Ready"}</div>
      </label>

      {error && <div className="mt-4 card p-4 text-sm text-white/70">{error}</div>}

      <div className="mt-6 card p-6">
        <div className="text-sm font-semibold">Uploaded</div>
        <div className="mt-4 grid gap-2">
          {docs.length === 0 ? (
            <div className="text-sm text-white/60">No documents yet</div>
          ) : (
            docs.map((d) => (
              <div key={d.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                <div>
                  <div className="text-sm font-medium">{d.file_name}</div>
                  <div className="text-xs text-white/60">Type {d.doc_type || "unknown"}</div>
                </div>
                <button className="btn btn-ghost px-3 py-2" onClick={() => remove(d)}>Remove</button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
