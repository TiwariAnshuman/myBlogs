function StatCard({ label, value, detail, icon: Icon, loading, error }) {
  return (
    <article
      aria-busy={loading}
      className="border border-border bg-surface px-5 py-5 sm:px-6 sm:py-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{label}</p>
          <p className="mt-4 font-serif text-4xl leading-none text-ink">
            {loading || error ? "—" : value}
          </p>
        </div>
        <span className="inline-flex h-10 w-10 items-center justify-center bg-paper text-accent">
          <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-5 border-t border-border pt-3 text-xs leading-5 text-muted">
        {loading ? "Loading account data…" : error ? "Data unavailable" : detail}
      </p>
    </article>
  );
}

export default StatCard;
