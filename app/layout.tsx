import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TaxSnap",
  description: "Snap your docs. File fast. Stay ready all year."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
