import { useEffect } from "react";
import type { ThemeMode } from "@/lib/types";

export function useTheme(theme: ThemeMode) {
  useEffect(() => {
    const root = document.documentElement;

    function applyTheme(mode: ThemeMode) {
      if (mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }

    applyTheme(theme);

    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = () => applyTheme("system");
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  }, [theme]);
}
