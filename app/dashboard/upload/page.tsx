"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

export default function UploadPage() {
  const supabase = createSupabaseBrowser();

  const [userId, setUserId] = useState<string | null>(null);
  const [returnId, setReturnId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;

      setUserId(data.user.id);

      const year = new Date().getFullYear();
      const { data: ret, error } = await supabase
        .from("tax_returns")
        .select("id")
        .eq("user_id", data.user.id)
        .eq("tax_year", year)
        .single();

      if (error) {
        console.error("Return lookup error", error);
        return;
      }

      setReturnId(ret.id);
    })();
  }, []);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !userId || !returnId) return;

    setUploading(true);
    setMessage("Uploading document…");

    const filePath = `${userId}/${Date.now()}-${file.name}`;

    // 1 Upload to storage
    const { error: uploadError } = await supabase.storage
      .from("tax-docs")
      .upload(filePath, file, { upsert: false });

    if (uploadError) {
      console.error(uploadError);
      setMessage("Upload failed");
      setUploading(false);
      return;
    }

    // 2 Save document metadata
    const { data: doc, error: docError } = await supabase
      .from("documents")
      .insert({
        user_id: userId,
        return_id: returnId,
        file_path: filePath,
        file_name: file.name,
        mime_type: file.type || "application/pdf",
      })
      .select()
      .single();

    if (docError) {
      console.error("Document insert error", docError);
      setMessage("Failed to save document");
      setUploading(false);
      return;
    }

    // 3 Trigger parsing
    setMessage("Reading your document…");

    await fetch("/api/documents/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documentId: doc.id,
        returnId,
        userId,
      }),
    });

    window.location.href = "/dashboard/returns/w2-preview";

    setUploading(false);
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Upload your tax documents</h1>
      <p className="mt-2 text-sm text-white/70">
        Upload W-2s, 1099s, and other tax documents. We will prefill what we can.
      </p>

      <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
        <input
          type="file"
          accept=".pdf,.png,.jpg,.jpeg"
          onChange={handleUpload}
          disabled={uploading}
        />
      </div>

      {message && (
        <div className="mt-4 rounded-2xl bg-white/5 p-4 text-sm">
          {message}
        </div>
      )}
    </div>
  );
}
