import { ArrowLeft, Construction } from "lucide-react";
import { Link } from "react-router-dom";

function AdminPlaceholder({ title, description }) {
  return (
    <section className="flex min-h-[55vh] items-center justify-center py-10">
      <div className="w-full max-w-xl border-y border-border py-12 text-center sm:py-16">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center bg-surface text-accent">
          <Construction size={20} strokeWidth={1.6} aria-hidden="true" />
        </span>
        <p className="mt-6 text-[10px] uppercase tracking-[0.22em] text-accent">
          In progress
        </p>
        <h2 className="mt-3 font-serif text-3xl text-ink">{title}</h2>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted">
          {description}
        </p>
        <Link
          to="/admin/dashboard"
          className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-accent transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to overview
        </Link>
      </div>
    </section>
  );
}

export default AdminPlaceholder;
