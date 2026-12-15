import { useEffect, useState } from "react";

import Hero from "../components/home/Hero";
import FeaturedArticle from "../components/home/FeaturedArticle";
import LatestArticles from "../components/home/LatestArticles";
import CategorySection from "../components/home/CategorySection";
import ApiStatus from "../components/ui/ApiStatus";
import { getApiErrorMessage, getArticles } from "../api";
import { useSeo } from "../hooks/useSeo.js";

function HomePage() {
  const [articleState, setArticleState] = useState({
    loading: true,
    articles: [],
    error: null,
  });
  const [retryCount, setRetryCount] = useState(0);

  useSeo({
    title: "Ideas, technology & things I'm learning",
    description:
      "A personal blog exploring technology, sharing what I learn, and documenting interesting ideas.",
    canonical: `${window.location.origin}/`,
    type: "website",
  });

  useEffect(() => {
    let active = true;

    getArticles({ limit: 4 })
      .then((result) => {
        if (active) {
          setArticleState({
            loading: false,
            articles: result.articles,
            error: null,
          });
        }
      })
      .catch((error) => {
        if (active) {
          setArticleState({
            loading: false,
            articles: [],
            error: getApiErrorMessage(
              error,
              "Could not load the latest articles."
            ),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  function retryArticles() {
    setArticleState({ loading: true, articles: [], error: null });
    setRetryCount((count) => count + 1);
  }

  return (
    <>
      <Hero />
      {articleState.loading || articleState.error ? (
        <section className="mx-auto max-w-7xl border-t border-border px-6 py-8 md:px-10">
          <ApiStatus
            loading={articleState.loading}
            error={articleState.error}
            onRetry={retryArticles}
            loadingMessage="Loading the latest stories..."
          />
        </section>
      ) : articleState.articles.length > 0 ? (
        <>
          <FeaturedArticle article={articleState.articles[0]} />
          <LatestArticles articles={articleState.articles.slice(1, 4)} />
        </>
      ) : (
        <p className="mx-auto max-w-7xl border-t border-border px-6 py-10 text-muted md:px-10">
          No articles have been published yet.
        </p>
      )}
      <CategorySection />
    </>
  );
}

export default HomePage;
