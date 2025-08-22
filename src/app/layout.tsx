import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { cn } from "@/lib/utils";
import { Inter } from "next/font/google";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_APP_NAME ?? "Solo Leveling",
  description: "AI-powered Solo Leveling quests, stats, and progression.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(inter.className, "min-h-dvh")}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <div className="min-h-dvh flex flex-col">
            <nav className="sticky top-0 z-50 backdrop-blur supports-[backdrop-filter]:bg-white/50 dark:supports-[backdrop-filter]:bg-black/30 border-b">
              <div className="container h-14 flex items-center justify-between">
                <Link href="/" className="font-semibold">
                  {process.env.NEXT_PUBLIC_APP_NAME ?? "Solo Leveling"}
                </Link>
                <div className="flex items-center gap-2">
                  <ThemeToggle />
                </div>
              </div>
            </nav>
            <main className="flex-1 container py-8">{children}</main>
            <footer className="border-t">
              <div className="container py-6 text-sm opacity-70">
                © {new Date().getFullYear()} • Solo Leveling demo
              </div>
            </footer>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}

function ThemeToggle() {
  "use client";
  const { setTheme, theme } = require("next-themes");
  return (
    <button
      className="rounded-xl border px-3 h-9 hover:bg-black/5 dark:hover:bg-white/10 transition"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
    >
      {theme === "dark" ? "🌙" : "☀️"}
    </button>
  );
}
