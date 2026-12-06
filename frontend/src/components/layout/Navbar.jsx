
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Search, Menu, X } from "lucide-react";

function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  const navItems = [
    { name: "Home", path: "/" },
    { name: "Articles", path: "/articles" },
    { name: "About", path: "/about" },
  ];

  useEffect(() => {
    if (isSearchOpen) {
      searchInputRef.current?.focus();
    }
  }, [isSearchOpen]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    const query = searchQuery.trim();

    if (!query) {
      return;
    }

    setIsSearchOpen(false);
    navigate(`/search?q=${encodeURIComponent(query)}`);
  }

  return (
    <header className="border-b border-border bg-paper">
      <nav className="max-w-7xl mx-auto px-6 md:px-10 h-20 flex items-center justify-between">

        <Link to="/" className="font-serif text-2xl font-bold tracking-tight">
          Anshuman<span className="text-accent">.</span>
        </Link>

        <div className="hidden md:flex items-center gap-9">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `text-sm transition-colors ${
                  isActive
                    ? "text-accent font-semibold"
                    : "text-muted hover:text-ink"
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-5">
          <button
            aria-label={isSearchOpen ? "Close article search" : "Search articles"}
            aria-expanded={isSearchOpen}
            aria-controls="navbar-search"
            type="button"
            onClick={() => setIsSearchOpen((isOpen) => !isOpen)}
            className="text-ink hover:text-accent transition"
          >
            {isSearchOpen ? <X size={19} /> : <Search size={19} />}
          </button>

          <button
            aria-label="Open menu"
            className="md:hidden text-ink"
          >
            <Menu size={22} />
          </button>

          <Link
            to="/articles"
            className="hidden sm:inline-flex bg-ink text-white px-5 py-2.5 rounded-full text-sm hover:bg-accent transition"
          >
            Read Articles
          </Link>
        </div>

      </nav>

      {isSearchOpen && (
        <div id="navbar-search" className="border-t border-border">
          <form
            role="search"
            onSubmit={handleSearchSubmit}
            className="max-w-7xl mx-auto px-6 md:px-10 py-5 flex gap-3"
          >
            <label htmlFor="navbar-search-input" className="sr-only">
              Search articles
            </label>
            <input
              ref={searchInputRef}
              id="navbar-search-input"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search articles..."
              className="min-w-0 flex-1 rounded-full border border-border bg-white px-5 py-3 text-sm text-ink outline-none focus:border-accent"
            />
            <button
              type="submit"
              className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent"
            >
              Search
            </button>
          </form>
        </div>
      )}
    </header>
  );
}

export default Navbar;
