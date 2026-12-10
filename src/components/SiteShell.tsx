"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiCommand, FiMoon, FiSun } from "react-icons/fi";
import { getPreference, savePreference, subscribeToStorage } from "@/lib/persistence";

type Theme = "dark" | "light";
type ThemeContextValue = { theme: Theme; toggleTheme: () => void };

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getThemeSnapshot(): Theme {
  return getPreference("theme") === "light" ? "light" : "dark";
}

function getServerTheme(): Theme {
  return "dark";
}

export function useSiteTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useSiteTheme must be used within SiteShell.");
  return context;
}

const links = [
  { href: "/", label: "Test" },
  { href: "/practice", label: "Practice" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/about", label: "About" },
];

export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const theme = useSyncExternalStore(subscribeToStorage, getThemeSnapshot, getServerTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () => savePreference("theme", theme === "dark" ? "light" : "dark"),
    }),
    [theme],
  );

  return (
    <ThemeContext.Provider value={value}>
      <div className="flex min-h-screen flex-col">
        <header className="site-header">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-5 px-5 py-5 sm:px-8">
            <Link href="/" className="brand-link" aria-label="Keystroke home">
              <span className="brand-mark"><FiCommand aria-hidden="true" /></span>
              <span>keystroke<span className="text-cyan-400">.</span></span>
            </Link>
            <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-2">
              {links.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    className={`nav-link ${active ? "nav-link-active" : ""}`}
                    href={link.href}
                    key={link.href}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <ThemeButton />
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="site-footer">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-6 text-sm sm:flex-row sm:px-8">
            <p>Keystroke. Find your rhythm.</p>
            <Link className="footer-link" href="/privacy">Privacy</Link>
          </div>
        </footer>
      </div>
    </ThemeContext.Provider>
  );
}

function ThemeButton() {
  const { theme, toggleTheme } = useSiteTheme();
  const Icon = theme === "dark" ? FiSun : FiMoon;
  return (
    <button
      type="button"
      className="icon-button ml-1"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
    >
      <Icon aria-hidden="true" />
    </button>
  );
}
