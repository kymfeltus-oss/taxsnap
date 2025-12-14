"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";
import { CreditCard, FileUp, Home, Layers, LifeBuoy, Sparkles } from "lucide-react";

const nav = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/upload", label: "Upload docs", icon: FileUp },
  { href: "/dashboard/returns", label: "Returns", icon: Layers },
  { href: "/dashboard/plans", label: "Plans", icon: Sparkles },
  { href: "/dashboard/card", label: "TaxSnap Card", icon: CreditCard },
  { href: "/dashboard/support", label: "Support", icon: LifeBuoy },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      <div className="container-x py-6">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/auth/sign-out" className="btn btn-ghost">
            Sign out
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
          <aside className="card p-4">
            <div className="text-xs text-white/60">Your workspace</div>
            <nav className="mt-3 grid gap-2">
              {nav.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-3 py-3 text-sm border border-white/10 hover:bg-white/10 transition",
                      active ? "bg-white/10" : "bg-white/0"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Sparkles className="h-4 w-4" />
                Creator friendly filing
              </div>
              <p className="mt-2 text-xs text-white/70">
                Built for brand deals, platform payouts, gigs, tips, and side income.
              </p>
            </div>
          </aside>

          <main className="card p-5 lg:p-7">{children}</main>
        </div>
      </div>
    </div>
  );
}
