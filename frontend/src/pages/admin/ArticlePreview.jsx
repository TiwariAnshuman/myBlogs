import { ArrowLeft, Eye } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import ArticleContent from "../../components/article/ArticleContent.jsx";
import { isSafeContentUrl } from "../../utils/isSafeContentUrl.js";

function ArticlePreview() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const article = state?.article;

  if (!article) {
    return (
      <section className="mx-auto max-w-3xl border border-border bg-surface px-6 py-10">
        <p className="text-xs uppercase tracking-[0.2em] text-accent">
          Private preview
        </p>
        <h1 className="mt-3 font-serif text-3xl text-ink">
          Preview is no longer available
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Preview content is held temporarily in this browser session and is not
          available after a refresh.
        </p>
        <Link
          to="/admin/articles"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-ink"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Return to articles
        </Link>
      </section>
    );
  }

  return (
    <div className="pb-10">
      <div className="mx-auto mb-8 flex max-w-5xl flex-wrap items-center justify-between gap-4 border border-border bg-surface px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center bg-paper text-accent">
            <Eye size={17} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">Private preview</p>
            <p className="text-xs text-muted">
              Not visible to public readers
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex h-9 items-center gap-2 border border-border px-3 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to editor
        </button>
      </div>

      <main className="pb-10">
        <header className="mx-auto max-w-4xl px-6 pb-12 pt-5 text-center sm:px-10">
          {article.category?.name && (
            <p className="text-xs uppercase tracking-[0.2em] text-accent">
              {article.category.name}
            </p>
          )}
          <h1 className="mt-5 font-serif text-4xl font-semibold leading-tight text-ink sm:text-6xl">
            {article.title || "Untitled article"}
          </h1>
          {article.excerpt && (
            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-muted sm:text-lg">
              {article.excerpt}
            </p>
          )}
          {article.tags?.length > 0 && (
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag._id}
                  className="border border-border px-2.5 py-1 text-[10px] uppercase tracking-wide text-muted"
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}
        </header>

        {isSafeContentUrl(article.coverImageUrl) && (
          <div className="mx-auto mb-12 aspect-[16/8] max-w-6xl overflow-hidden bg-paper px-6">
            <img
              src={article.coverImageUrl}
              alt={article.coverImageAlt || article.title || ""}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <article className="mx-auto max-w-3xl space-y-6 px-6 sm:px-10">
          <ArticleContent content={article.content} />
        </article>
      </main>
    </div>
  );
}

export default ArticlePreview;
