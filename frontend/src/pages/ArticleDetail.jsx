
import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Clock3 } from "lucide-react";

import CategoryBadge from "../components/ui/CategoryBadge";
import ArticleMeta from "../components/ui/ArticleMeta";
import ApiStatus from "../components/ui/ApiStatus";
import ArticleContent from "../components/article/ArticleContent";
import { isSafeContentUrl } from "../utils/isSafeContentUrl.js";
import { getApiErrorMessage, getArticleBySlug, getArticles } from "../api";
import { estimateReadTime } from "../utils/articleFormatting";

function ArticleDetail() {
  const { slug } = useParams();
  const [retryCount, setRetryCount] = useState(0);
  const [requestState, setRequestState] = useState({
    slug: null,
    loading: true,
    article: null,
    relatedArticles: [],
    relatedError: null,
    error: null,
    notFound: false,
  });

  useEffect(() => {
    let active = true;

    getArticleBySlug(slug)
      .then(async (article) => {
        if (!active) {
          return;
        }

        setRequestState({
          slug,
          loading: false,
          article,
          relatedArticles: [],
          relatedError: null,
          error: null,
          notFound: false,
        });

        if (!article.category?._id) {
          return;
        }

        try {
          const result = await getArticles({
            category: article.category._id,
            limit: 3,
          });
          const relatedArticles = result.articles
            .filter((related) => related.slug !== article.slug)
            .slice(0, 2);

          if (active) {
            setRequestState((current) =>
              current.slug === slug
                ? { ...current, relatedArticles }
                : current
            );
          }
        } catch (error) {
          if (active) {
            setRequestState((current) =>
              current.slug === slug
                ? {
                    ...current,
                    relatedError: getApiErrorMessage(
                      error,
                      "Could not load related articles."
                    ),
                  }
                : current
            );
          }
        }
      })
      .catch((error) => {
        if (active) {
          setRequestState({
            slug,
            loading: false,
            article: null,
            relatedArticles: [],
            relatedError: null,
            error:
              error.response?.status === 404
                ? null
                : getApiErrorMessage(error, "Could not load this article."),
            notFound: error.response?.status === 404,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [slug, retryCount]);

  const requestMatches = requestState.slug === slug;
  const loading = !requestMatches || requestState.loading;
  const article = requestMatches ? requestState.article : null;

  function retryRequest() {
    setRequestState({
      slug: null,
      loading: true,
      article: null,
      relatedArticles: [],
      relatedError: null,
      error: null,
      notFound: false,
    });
    setRetryCount((count) => count + 1);
  }

  if (loading) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-24">
        <ApiStatus loading loadingMessage="Loading article..." />
      </main>
    );
  }

  if (requestState.notFound) {
    return <Navigate to="/404" replace />;
  }

  if (requestState.error || !article) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-24">
        <ApiStatus
          error={requestState.error || "Could not load this article."}
          onRetry={retryRequest}
        />
      </main>
    );
  }

  const relatedArticles = requestState.relatedArticles;
  const categoryName = article.category?.name ?? "Uncategorized";
  const readTime = estimateReadTime(article.content);

  return (
    <main className="min-h-screen">

      {/* Article Header */}
      <header className="max-w-4xl mx-auto px-6 pt-16 md:pt-24 pb-12">

        <Link
          to="/articles"
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent transition mb-12"
        >
          <ArrowLeft size={16} />
          Back to articles
        </Link>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          <CategoryBadge category={categoryName} />
        </div>

        <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight text-ink">
          {article.title}
        </h1>

        <p className="mt-7 text-lg md:text-xl leading-8 text-muted">
          {article.excerpt}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-border py-5">

          <ArticleMeta
            article={article}
          />

          <div className="flex items-center gap-2 text-xs text-muted">
            <Clock3 size={15} />
            {readTime} min read
          </div>

        </div>

      </header>

      {/* Cover Image */}
      <div className="max-w-6xl mx-auto px-6">

        <div className="aspect-[16/8] bg-gradient-to-br from-[#E9DED0] to-[#D6C5B3] overflow-hidden">

          {isSafeContentUrl(article.coverImage?.url) && (
            <img
              src={article.coverImage.url}
              alt={article.coverImage.alt || article.title}
              className="w-full h-full object-cover"
            />
          )}

          {!isSafeContentUrl(article.coverImage?.url) && (
            <div className="w-full h-full flex items-center justify-center">
              <span className="font-serif text-8xl text-accent/40">
                A.
              </span>
            </div>
          )}

        </div>

      </div>

      {/* Article Content */}
      <article className="max-w-3xl mx-auto px-6 py-16 md:py-24">
        <ArticleContent content={article.content} />

        {/* End of Article */}
        <div className="mt-20 pt-8 border-t border-border">

          <p className="font-serif text-2xl italic text-ink">
            Thanks for reading.
          </p>

          <Link
            to="/articles"
            className="inline-flex items-center gap-2 mt-6 text-sm font-semibold text-accent hover:text-ink transition"
          >
            Explore more articles
            <ArrowUpRight size={17} />
          </Link>

        </div>

      </article>

      {/* Related Articles */}
      {(relatedArticles.length > 0 || requestState.relatedError) && (
        <section className="max-w-7xl mx-auto px-6 md:px-10 py-16 border-t border-border">

          <h2 className="font-serif text-3xl md:text-4xl mb-10">
            More in {categoryName}
          </h2>

          {relatedArticles.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {relatedArticles.map((related) => (
                <Link
                  key={related._id}
                  to={`/articles/${related.slug}`}
                  className="group border-b border-border pb-6"
                >
                  <p className="text-xs uppercase tracking-widest text-accent mb-3">
                    {related.category?.name ?? categoryName}
                  </p>

                  <h3 className="font-serif text-2xl group-hover:text-accent transition">
                    {related.title}
                  </h3>

                  <p className="text-sm text-muted mt-3 leading-7">
                    {related.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          )}

          <ApiStatus
            error={requestState.relatedError}
            onRetry={retryRequest}
          />

        </section>
      )}

    </main>
  );
}

export default ArticleDetail;
