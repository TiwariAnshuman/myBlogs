import { useCallback, useEffect, useMemo, useState } from "react";

import ThemeContext from "./themeContext.js";
import {
  getSystemTheme,
  persistThemePreference,
  readStoredThemePreference,
  resolveTheme,
} from "../theme/theme.js";

function applyThemeToDocument(theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

export function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(() => {
    return readStoredThemePreference(window.localStorage) || "system";
  });
  const [systemTheme, setSystemTheme] = useState(() => getSystemTheme());

  useEffect(() => {
    if (preference !== "system") {
      return undefined;
    }

    if (typeof window.matchMedia !== "function") {
      return undefined;
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");

    function handleSystemThemeChange(event) {
      setSystemTheme(event.matches ? "dark" : "light");
    }

    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", handleSystemThemeChange);
      return () => media.removeEventListener("change", handleSystemThemeChange);
    }

    media.addListener(handleSystemThemeChange);
    return () => media.removeListener(handleSystemThemeChange);
  }, [preference]);

  const resolvedTheme = resolveTheme(preference, systemTheme);

  useEffect(() => {
    const root = document.documentElement;
    const currentTheme = root.getAttribute("data-theme");

    if (currentTheme === resolvedTheme) {
      return undefined;
    }

    root.classList.add("theme-transition");
    applyThemeToDocument(resolvedTheme);

    const timeout = window.setTimeout(() => {
      root.classList.remove("theme-transition");
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [resolvedTheme]);

  const updatePreference = useCallback((next) => {
    persistThemePreference(window.localStorage, next);
    setPreference(next);
  }, []);

  const value = useMemo(
    () => ({
      preference,
      resolvedTheme,
      setPreference: updatePreference,
    }),
    [preference, resolvedTheme, updatePreference]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
