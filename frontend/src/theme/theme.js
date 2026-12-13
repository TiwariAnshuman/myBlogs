export const THEME_STORAGE_KEY = "myblogs-theme";

const THEME_PREFERENCES = ["light", "dark", "system"];

export function readStoredThemePreference(storage) {
  let value;

  try {
    value = storage.getItem(THEME_STORAGE_KEY);
  } catch {
    value = null;
  }

  if (THEME_PREFERENCES.includes(value)) {
    return value;
  }

  return null;
}

export function persistThemePreference(storage, preference) {
  try {
    storage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    return null;
  }

  return preference;
}

export function resolveTheme(preference, prefersDark) {
  if (preference === "light") {
    return "light";
  }

  if (preference === "dark") {
    return "dark";
  }

  return prefersDark ? "dark" : "light";
}

export function getSystemTheme() {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return "light";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}
