"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";

export type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const hasAppliedInitialRef = useRef(false);

  useEffect(() => {
    setMounted(true);

    try {
      const storedTheme = localStorage.getItem("theme") as Theme | null;
      if (storedTheme === "light" || storedTheme === "dark") {
        setTheme(storedTheme);
        return;
      }
    } catch {
      // Ignore storage errors
    }

    const systemPrefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    setTheme(systemPrefersDark ? "dark" : "light");
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const isUserToggle = hasAppliedInitialRef.current;
    hasAppliedInitialRef.current = true;

    if (isUserToggle) {
      setIsTransitioning(true);
      document.documentElement.classList.add("theme-changing");
    }

    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);

    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Ignore storage errors
    }

    if (theme === "light") {
      document.documentElement.style.backgroundColor = "#F4F7FA";
      document.documentElement.style.color = "#001427";
      document.body.style.backgroundColor = "#F4F7FA";
      document.body.style.color = "#001427";
    } else {
      document.documentElement.style.backgroundColor = "#001427";
      document.documentElement.style.color = "#F5F7FA";
      document.body.style.backgroundColor = "#001427";
      document.body.style.color = "#F5F7FA";
    }

    if (!isUserToggle) return;

    const cleanup = setTimeout(() => {
      document.documentElement.classList.remove("theme-changing");
      setIsTransitioning(false);
    }, 300);

    return () => {
      clearTimeout(cleanup);
      document.documentElement.classList.remove("theme-changing");
    };
  }, [theme, mounted]);

  const toggleTheme = () => {
    if (!isTransitioning) {
      setTheme((prev) => (prev === "dark" ? "light" : "dark"));
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);

  if (context === undefined && typeof window === "undefined") {
    return { theme: "dark", toggleTheme: () => {}, setTheme: () => {} };
  }

  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  return context;
}
