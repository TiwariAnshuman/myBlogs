import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import gsap from "gsap";

import ArticleCard from "../components/ui/ArticleCard";
import CategoryBadge from "../components/ui/CategoryBadge";
import ArticleMeta from "../components/ui/ArticleMeta";
import ApiStatus from "../components/ui/ApiStatus";
import ArticleContent from "../components/article/ArticleContent";
import ArticleLikeButton from "../components/ui/ArticleLikeButton";
import CommentsSection from "../components/comments/CommentsSection";
import { isSafeContentUrl } from "../utils/isSafeContentUrl.js";
import { getApiErrorMessage, getArticleBySlug, getArticles } from "../api";
import { useSeo } from "../hooks/useSeo.js";
import useScrollReveal from "../hooks/useScrollReveal";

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
  const [failedCoverUrl, setFailedCoverUrl] = useState("");
  const [readingProgress, setReadingProgress] = useState({
    slug: null,
    value: 0,
  });
  const pageRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const requestMatches = requestState.slug === slug;
  const loading = !requestMatches || requestState.loading;
  const article = requestMatches ? requestState.article : null;

  useSeo({
    title: article?.title,
    description: article?.excerpt || article?.seo?.description,
    canonical: `${window.location.origin}/articles/${article?.slug || slug}`,
    image: isSafeContentUrl(article?.coverImage?.url)
      ? article.coverImage.url
      : undefined,
    type: "article",
    jsonLd: article
      ? {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.excerpt,
          image: isSafeContentUrl(article.coverImage?.url)
            ? article.coverImage.url
            : undefined,
          datePublished: article.publishedAt || article.createdAt,
          dateModified: article.updatedAt,
          author: {
            "@type": "Person",
            name: "Anshuman Tiwari",
          },
          publisher: {
            "@type": "Person",
            name: "Anshuman Tiwari",
          },
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": `${window.location.origin}/articles/${article.slug}`,
          },
        }
      : undefined,
  });
  const articleId = article?._id;

  useScrollReveal(pageRef, articleId);

  useEffect(() => {
    let active = true;

    getArticleBySlug(slug)
      .then(async (loadedArticle) => {
        if (!active) {
          return;
        }

        setRequestState({
          slug,
          loading: false,
          article: loadedArticle,
          relatedArticles: [],
          relatedError: null,
          error: null,
          notFound: false,
        });

        if (!loadedArticle.category?._id) {
          return;
        }

        try {
          const result = await getArticles({
            category: loadedArticle.category._id,
            limit: 3,
          });
          const relatedArticles = result.articles
            .filter((related) => related.slug !== loadedArticle.slug)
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

  useEffect(() => {
    if (reduceMotion || !articleId || !pageRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.from("[data-article-intro]", {
        opacity: 0.65,
        y: 10,
        duration: 0.45,
        stagger: 0.08,
        ease: "power2.out",
      });
    }, pageRef);

    return () => context.revert();
  }, [articleId, reduceMotion]);

  useEffect(() => {
    const page = pageRef.current;
    if (!articleId || !page || article?.slug !== slug) {
      return undefined;
    }

    let frame = 0;
    function updateProgress() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = page.getBoundingClientRect();
        const start = bounds.top + window.scrollY;
        const end = bounds.bottom + window.scrollY;
        const scrollableDistance = end - start - window.innerHeight;
        const value =
          scrollableDistance <= 0
            ? 1
            : Math.min(
                1,
                Math.max(0, (window.scrollY - start) / scrollableDistance)
              );

        setReadingProgress({ slug, value });
      });
    }

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [
    articleId,
    article?.slug,
    failedCoverUrl,
    requestState.relatedArticles.length,
    slug,
  ]);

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
      <main className="mx-auto max-w-4xl px-6 py-20">
        <ApiStatus loading loadingMessage="Loading article..." />
      </main>
    );
  }

  if (requestState.notFound) {
    return <Navigate to="/404" replace />;
  }

  if (requestState.error || !article) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-20">
        <ApiStatus
          error={requestState.error || "Could not load this article."}
          onRetry={retryRequest}
        />
      </main>
    );
  }

  const categoryName = article.category?.name ?? "Uncategorized";
  const coverImageUrl = isSafeContentUrl(article.coverImage?.url)
    ? article.coverImage.url
    : "";
  const showCoverImage = coverImageUrl && failedCoverUrl !== coverImageUrl;
  const progress =
    readingProgress.slug === slug ? readingProgress.value : 0;
  const relatedArticles = requestState.relatedArticles;


  return (
    <>
      <div
        role="progressbar"
        aria-label="Article reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 bg-border/50"
      >
        <div
          className="h-full origin-left bg-accent"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <main ref={pageRef} className="min-h-screen">
        <header className="mx-auto max-w-4xl px-6 pb-10 pt-10 md:pb-12 md:pt-14">
          <Link
            to="/articles"
            className="mb-9 inline-flex min-h-10 items-center gap-2 text-sm text-muted transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            All articles
          </Link>

          <div data-article-intro className="mb-5">
            {article.category?.slug ? (
              <Link
                to={`/category/${article.category.slug}`}
                className="inline-flex rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <CategoryBadge category={categoryName} />
              </Link>
            ) : (
              <CategoryBadge category={categoryName} />
            )}
          </div>

          <h1
            data-article-intro
            className="font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl md:text-6xl"
          >
            {article.title}
          </h1>

          {article.excerpt && (
            <p
              data-article-intro
              className="mt-5 max-w-3xl text-lg leading-8 text-muted sm:text-xl"
            >
              {article.excerpt}
            </p>
          )}

          <div
            data-article-intro
            className="mt-7 border-y border-border py-4"
          >
            <ArticleMeta article={article} author="Anshuman Tiwari" />
          </div>
        </header>

        {showCoverImage && (
          <div className="mx-auto max-w-6xl px-6">
            <div
              data-scroll-reveal
              className="aspect-[16/9] overflow-hidden bg-editor sm:aspect-[16/8]"
            >
              <img
                src={coverImageUrl}
                alt={article.coverImage.alt || article.title}
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover"
                onError={() => setFailedCoverUrl(coverImageUrl)}
              />
            </div>
          </div>
        )}

        <article
          data-scroll-reveal
          className="mx-auto max-w-3xl px-6 py-12 sm:py-16 md:py-20"
        >
          <ArticleContent content={article.content} />

          <div className="mt-14 border-t border-border pt-7 sm:mt-16">
            <p className="text-sm text-muted">Filed under</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {article.category?.slug ? (
                <Link
                  to={`/category/${article.category.slug}`}
                  className="inline-flex rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <CategoryBadge category={categoryName} />
                </Link>
              ) : (
                <CategoryBadge category={categoryName} />
              )}
              {article.tags?.map((tag) => (
                <span
                  key={tag._id ?? tag.slug ?? tag.name}
                  className="inline-flex items-center rounded-full border border-border px-3 py-1 text-xs text-muted"
                >
                  {tag.name}
                </span>
              ))}
            </div>
            <Link
              to="/articles"
              className="mt-7 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Back to all articles <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </article>

        <div className="mx-auto max-w-3xl px-6 pb-12">
          <div className="flex items-center gap-4 border-t border-border pt-6">
            <ArticleLikeButton
              articleId={article._id}
              returnTo={`/articles/${article.slug}`}
            />
          </div>
          <CommentsSection articleId={article._id} articleSlug={article.slug} />
        </div>

        {(relatedArticles.length > 0 || requestState.relatedError) && (
          <section className="border-t border-border">
            <div className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-14">
              <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
                More in {categoryName}
              </h2>
              {relatedArticles.length > 0 ? (
                <div className="mt-7 grid grid-cols-1 gap-8 md:grid-cols-2">
                  {relatedArticles.map((related) => (
                    <ArticleCard key={related._id} article={related} />
                  ))}
                </div>
              ) : (
                <ApiStatus error={requestState.relatedError} />
              )}
            </div>
          </section>
        )}
      </main>
    </>
  );
}

export default ArticleDetail;
