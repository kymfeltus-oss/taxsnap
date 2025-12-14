import { GradientBg } from "@/components/ui/GradientBg";
import { TopNav } from "@/components/ui/TopNav";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <GradientBg />
      <div className="container-x relative">
        <TopNav />
        <div className="mx-auto max-w-md">{children}</div>
      </div>
    </div>
  );
}
