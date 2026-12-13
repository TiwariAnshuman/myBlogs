import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, X } from "lucide-react";

import SiteLogo from "./SiteLogo.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();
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
