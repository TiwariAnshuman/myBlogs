
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function Footer() {
  return (
    <footer className="border-t border-border bg-paper mt-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-12">

        <div className="flex flex-col md:flex-row justify-between gap-10">

          <div>
            <Link to="/" className="font-serif text-2xl font-bold">
              Anshuman<span className="text-accent">.</span>
            </Link>

            <p className="text-muted text-sm mt-4 max-w-sm leading-7">
              Thoughts, ideas, experiences and observations
              from my corner of the internet.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-xs uppercase tracking-widest text-muted">
              Explore
            </p>

            <Link to="/" className="text-sm hover:text-accent">Home</Link>
            <Link to="/articles" className="text-sm hover:text-accent">Articles</Link>
            <Link to="/about" className="text-sm hover:text-accent">About</Link>
          </div>

          <a
            href="https://github.com/TiwariAnshuman"
            target="_blank"
            rel="noreferrer"
            className="text-sm flex items-center gap-2 hover:text-accent"
          >
            GitHub <ArrowUpRight size={15} />
          </a>

        </div>

        <div className="border-t border-border mt-12 pt-6 flex flex-col sm:flex-row justify-between gap-3 text-xs text-muted">
          <p>© {new Date().getFullYear()} Anshuman Tiwari. All rights reserved.</p>
          <p>Designed with intention.</p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
