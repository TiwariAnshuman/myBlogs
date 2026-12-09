import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-paper">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8 sm:flex-row sm:items-center sm:justify-between md:px-10">
        <Link
          to="/"
          className="font-serif text-lg font-bold tracking-tight text-ink"
        >
          Anshuman Tiwari<span className="text-accent">.</span>
        </Link>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/" className="text-sm text-muted transition-colors hover:text-accent">
            Home
          </Link>
          <Link to="/articles" className="text-sm text-muted transition-colors hover:text-accent">
            Articles
          </Link>
          <Link to="/about" className="text-sm text-muted transition-colors hover:text-accent">
            About
          </Link>
          <a
            href="https://github.com/TiwariAnshuman"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-accent"
          >
            GitHub <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </nav>

        <p className="text-xs text-muted">
          © {new Date().getFullYear()} Anshuman Tiwari
        </p>
      </div>
    </footer>
  );
}

export default Footer;
