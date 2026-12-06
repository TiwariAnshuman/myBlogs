import { Link } from "react-router-dom";
import Button from "../components/ui/Button";

function NotFoundPage() {
  return (
    <main className="min-h-[65vh] flex flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-accent text-sm uppercase tracking-[0.25em]">404</p>

      <h1 className="font-serif text-4xl md:text-6xl font-bold mt-4 text-ink">
        Page not found
      </h1>

      <p className="text-muted mt-5 max-w-md leading-7">
        The page you’re looking for may have moved or no longer exists. You can
        head home or browse the journal instead.
      </p>

      <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
        <Button to="/">Back to Home</Button>
        <Link
          to="/articles"
          className="text-sm font-semibold text-accent underline underline-offset-4 transition hover:text-ink"
        >
          Browse Articles
        </Link>
      </div>
    </main>
  );
}

export default NotFoundPage;
