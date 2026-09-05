import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RiskPilot — AI Payment Risk & Verification Platform",
  description: "Verify payment requests, detect impersonation scams, and evaluate transaction risk before you pay. Track 02: AI Risk Manager.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
