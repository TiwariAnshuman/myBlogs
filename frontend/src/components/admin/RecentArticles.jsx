import { ArrowRight, FileText } from "lucide-react";
import { Link } from "react-router-dom";

import ApiStatus from "../ui/ApiStatus.jsx";

function formatUpdatedDate(value) {
  if (!value) {
    return "Not updated";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not updated";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function RecentArticles({ articles, loading, error, onRetry }) {
  return (
    <section className="border border-border bg-white">
      <div className="flex flex-col gap-3 border-b border-border px-5 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-7">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
            The journal
          </p>
          <h2 className="mt-2 font-serif text-2xl text-ink">
            Recent articles
          </h2>
        </div>
        <Link
          to="/admin/articles"
          className="inline-flex items-center gap-2 text-sm font-medium text-accent transition-colors hover:text-ink"
        >
          View all <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <p role="status" className="px-5 py-8 text-sm text-muted sm:px-7">
          Loading your articles…
        </p>
      ) : error ? (
        <div className="px-5 py-2 sm:px-7">
          <ApiStatus loading={false} error={error} onRetry={onRetry} />
        </div>
      ) : articles.length === 0 ? (
        <div className="px-5 py-10 text-center sm:px-7">
          <span className="mx-auto inline-flex h-11 w-11 items-center justify-center bg-paper text-accent">
            <FileText size={19} aria-hidden="true" />
          </span>
          <h3 className="mt-4 font-serif text-xl text-ink">
            Your first story starts here
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
            There are no articles yet. Create a draft to begin building your
            journal.
          </p>
          <Link
            to="/admin/articles/new"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-ink"
          >
            Write an article <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {articles.map((article) => (
            <li
              key={article._id}
              className="grid grid-cols-2 items-center gap-x-3 gap-y-3 px-5 py-4 sm:grid-cols-[minmax(0,1.7fr)_minmax(6rem,0.8fr)_7rem_8rem_3rem] sm:gap-4 sm:px-7"
            >
              <div className="col-span-2 min-w-0 sm:col-span-1">
                <Link
                  to={`/admin/articles/${article._id}/edit`}
                  className="block truncate font-medium text-ink transition-colors hover:text-accent"
                  title={article.title}
                >
                  {article.title}
                </Link>
                <p className="mt-1 text-xs text-muted sm:hidden">
                  {article.category?.name || "Uncategorized"}
                </p>
              </div>

              <span className="hidden truncate text-sm text-muted sm:block">
                {article.category?.name || "Uncategorized"}
              </span>

              <span
                className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                  article.status === "published"
                    ? "bg-[#EEF2ED] text-[#49624E]"
                    : "bg-paper text-muted"
                }`}
              >
                {article.status === "published" ? "Published" : "Draft"}
              </span>

              <span className="text-xs text-muted">
                <span className="text-[10px] uppercase tracking-wide sm:hidden">
                  Updated ·{" "}
                </span>
                {formatUpdatedDate(article.updatedAt)}
              </span>

              <Link
                to={`/admin/articles/${article._id}/edit`}
                className="justify-self-end text-sm font-medium text-accent transition-colors hover:text-ink"
                aria-label={`Edit ${article.title}`}
              >
                Edit
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default RecentArticles;
