"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowser } from "@/lib/supabase/client";

export default function SignOutPage() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      const supabase = createSupabaseBrowser();
      await supabase.auth.signOut();
      router.push("/");
      router.refresh();
    })();
  }, [router]);

  return (
    <div className="min-h-screen grid place-items-center">
      <div className="card p-6">Signing out</div>
    </div>
  );
}
