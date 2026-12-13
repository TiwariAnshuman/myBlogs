import assert from "node:assert/strict";
import { test } from "node:test";

import {
  getSystemTheme,
  persistThemePreference,
  readStoredThemePreference,
  resolveTheme,
} from "./theme.js";

function createStorage(initial = {}) {
  const store = { ...initial };

  return {
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, value) => {
      store[key] = String(value);
    },
  };
}

test("readStoredThemePreference returns a valid stored preference", () => {
  const storage = createStorage({ "myblogs-theme": "dark" });
  assert.equal(readStoredThemePreference(storage), "dark");
});

test("readStoredThemePreference rejects invalid stored values", () => {
  const storage = createStorage({ "myblogs-theme": "purple" });
  assert.equal(readStoredThemePreference(storage), null);
});

test("readStoredThemePreference returns null when storage is empty", () => {
  assert.equal(readStoredThemePreference(createStorage()), null);
});

test("resolveTheme resolves light and dark regardless of system", () => {
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("dark", false), "dark");
});

test("resolveTheme resolves system from the system preference", () => {
  assert.equal(resolveTheme("system", true), "dark");
  assert.equal(resolveTheme("system", false), "light");
});

test("persistThemePreference stores the preference", () => {
  const storage = createStorage();
  persistThemePreference(storage, "dark");
  assert.equal(storage.getItem("myblogs-theme"), "dark");
});

test("getSystemTheme reads the media query result", () => {
  const originalWindow = globalThis.window;
  globalThis.window = {
    matchMedia: () => ({ matches: true }),
  };

  try {
    assert.equal(getSystemTheme(), "dark");
  } finally {
    if (originalWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
  }
});
