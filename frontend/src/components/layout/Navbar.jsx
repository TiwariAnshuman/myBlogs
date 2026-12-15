import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, X } from "lucide-react";

import SiteLogo from "./SiteLogo.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import { useReaderAuth } from "../../context/useReaderAuth.js";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isReaderMenuOpen, setIsReaderMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const { user, status, logout } = useReaderAuth();
  const navItems = [
    { name: "Home", path: "/" },
    { name: "Articles", path: "/articles" },
    { name: "About", path: "/about" },
  ];

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  function renderNavLink(item, mobile = false) {
    return (
      <motion.div
        key={item.path}
        whileHover={reduceMotion ? undefined : { y: -1 }}
        transition={{ duration: 0.18 }}
        className={mobile ? "w-full" : "inline-flex"}
      >
        <NavLink
          to={item.path}
          onClick={() => setIsMenuOpen(false)}
          className={({ isActive }) =>
            `text-sm transition-colors ${
              mobile ? "block py-3" : ""
            } ${
              isActive
                ? "font-semibold text-accent"
                : "text-muted hover:text-ink"
            }`
          }
        >
          {item.name}
        </NavLink>
      </motion.div>
    );
  }

  return (
    <header className="border-b border-border bg-paper">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 md:px-10"
      >
        <Link
          to="/"
          aria-label="Anshuman Tiwari home"
          className="flex min-w-0 items-center font-serif text-lg font-bold tracking-tight text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:text-xl"
        >
          <SiteLogo
            fallbackClassName="whitespace-nowrap"
            imageClassName="max-h-12 max-w-[11rem] object-contain sm:max-w-[14rem]"
          />
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => renderNavLink(item))}
        </div>

        <ThemeToggle />

        {status === "authenticated" && user ? (
          <div className="relative">
            <button
              type="button"
              aria-label="Reader account menu"
              aria-expanded={isReaderMenuOpen}
              onClick={() => setIsReaderMenuOpen((open) => !open)}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-3 text-sm text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-soft font-serif text-sm text-accent">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              )}
              <span className="hidden sm:inline">{user.name}</span>
            </button>

            {isReaderMenuOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-44 rounded border border-border bg-surface p-1 shadow-lg">
                <Link
                  to="/profile"
                  onClick={() => setIsReaderMenuOpen(false)}
                  className="block rounded px-3 py-2 text-sm text-ink hover:bg-hover"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsReaderMenuOpen(false);
                    void logout();
                  }}
                  className="block w-full rounded px-3 py-2 text-left text-sm text-ink hover:bg-hover"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="text-sm text-muted transition-colors hover:text-ink"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-button px-4 py-2 text-sm font-semibold text-buttonText transition-colors hover:bg-accent"
            >
              Register
            </Link>
          </div>
        )}

        <button
          type="button"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden"
        >
          {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      <AnimatePresence initial={false}>
        {isMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-border md:hidden"
          >
            <div className="mx-auto max-w-7xl divide-y divide-border px-6 py-2 md:px-10">
              {navItems.map((item) => renderNavLink(item, true))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Navbar;
