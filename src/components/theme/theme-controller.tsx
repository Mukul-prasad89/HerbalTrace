"use client";

import { useEffect, useRef } from "react";
import { getSetting } from "@/lib/db";

function applyTheme(theme: string) {
  const root = document.documentElement;
  const setDark = (isDark: boolean) => {
    if (isDark) {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }
  };

  if (theme === "dark") {
    setDark(true);
  } else if (theme === "light") {
    setDark(false);
  } else {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDark(prefersDark);
  }
}

export function ThemeController() {
  const mediaListenerAdded = useRef(false);

  useEffect(() => {
    let media: MediaQueryList | null = null;
    const handleSystemChange = (e: MediaQueryListEvent) => {
      // Only respect system when settings say "system"
      const themeSetting = localStorage.getItem("traceherbs-theme") || "system";
      if (themeSetting === "system") {
        applyTheme(e.matches ? "dark" : "light");
      }
    };

    (async () => {
      const theme = (await getSetting("theme")) ?? localStorage.getItem("traceherbs-theme") ?? "system";
      // Mirror to localStorage for faster boot before IndexedDB is ready
      try { localStorage.setItem("traceherbs-theme", theme); } catch {}
      applyTheme(theme);

      if (theme === "system" && window.matchMedia && !mediaListenerAdded.current) {
        media = window.matchMedia('(prefers-color-scheme: dark)');
        media.addEventListener('change', handleSystemChange);
        mediaListenerAdded.current = true;
      }
    })();

    return () => {
      if (media && mediaListenerAdded.current) {
        media.removeEventListener('change', handleSystemChange);
        mediaListenerAdded.current = false;
      }
    };
  }, []);

  return null;
}