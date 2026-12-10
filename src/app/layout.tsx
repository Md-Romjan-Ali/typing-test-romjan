import type { Metadata } from "next";
import type { ReactNode } from "react";
import SiteShell from "@/components/SiteShell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Keystroke — Typing Speed Test",
    template: "%s | Keystroke",
  },
  description:
    "A focused online typing test to measure your WPM, improve accuracy, and find your flow.",
  applicationName: "Keystroke",
  keywords: ["typing test", "typing speed", "WPM", "typing practice"],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased" data-theme="dark">
      <body className="min-h-full">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
