import { useEffect, useRef, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

import { useTheme } from "../../context/useTheme.js";

const THEME_OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

function ThemeToggle() {
  const { preference, resolvedTheme, setPreference } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  function handleSelect(value) {
    setPreference(value);
    setIsOpen(false);
  }

  function renderTriggerIcon() {
    if (resolvedTheme === "dark") {
      return <Moon size={18} aria-hidden="true" />;
    }

    if (preference === "system") {
      return <Monitor size={18} aria-hidden="true" />;
    }

    return <Sun size={18} aria-hidden="true" />;
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Toggle theme"
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {renderTriggerIcon()}
      </button>

      {isOpen && (
        <div
          role="radiogroup"
          aria-label="Theme preference"
          className="absolute right-0 top-full z-50 mt-2 w-44 rounded border border-border bg-surface p-1 shadow-lg"
        >
          {THEME_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={preference === option.value}
              onClick={() => handleSelect(option.value)}
              className={`block w-full rounded px-3 py-2 text-left text-sm transition-colors ${
                preference === option.value
                  ? "bg-hover text-accent"
                  : "text-ink hover:bg-hover"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ThemeToggle;
