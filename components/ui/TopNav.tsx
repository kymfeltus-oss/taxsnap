"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

export function TopNav() {
  const pathname = usePathname();
  const onHome = pathname === "/";

  return (
    <div className="sticky top-0 z-40 border-b border-white/10 bg-black/60 backdrop-blur">
      <div className="container-x flex items-center justify-between py-4">
        <Link href="/" className="hover:opacity-90">
          <Logo />
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/pricing"
            className={cn("btn btn-ghost", onHome ? "" : "")}
          >
            Plans
          </Link>
          <Link href="/auth/sign-in" className="btn btn-primary">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
