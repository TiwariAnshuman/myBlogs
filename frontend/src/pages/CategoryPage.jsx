
import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import ArticleCard from "../components/ui/ArticleCard";
import ApiStatus from "../components/ui/ApiStatus";
import { getApiErrorMessage, getArticles, getCategories } from "../api";
import { useSeo } from "../hooks/useSeo.js";

function CategoryPage() {
  const { category } = useParams();
  const categorySlug = category?.toLowerCase() ?? "";
  const [retryCount, setRetryCount] = useState(0);
  const [requestState, setRequestState] = useState({
    slug: null,
    loading: true,
    category: null,
    result: null,
    error: null,
    notFound: false,
  });

  useEffect(() => {
    let active = true;

    async function loadCategory() {
      try {
        const categories = await getCategories();
        const normalizedName = categorySlug.replace(/-/g, " ");
        const matchedCategory = categories.find(
          (item) =>
            item.isActive &&
            (item.slug.toLowerCase() === categorySlug ||
              item.name.toLowerCase() === categorySlug ||
              item.name.toLowerCase() === normalizedName)
        );

        if (!matchedCategory) {
          if (active) {
            setRequestState({
              slug: categorySlug,
              loading: false,
              category: null,
              result: null,
              error: null,
              notFound: true,
            });
          }
          return;
        }

        const result = await getArticles({
          category: matchedCategory._id,
          page: 1,
          limit: 100,
        });

        if (active) {
          setRequestState({
            slug: categorySlug,
            loading: false,
            category: matchedCategory,
            result,
            error: null,
            notFound: false,
          });
        }
      } catch (error) {
        if (active) {
          setRequestState({
            slug: categorySlug,
            loading: false,
            category: null,
            result: null,
            error: getApiErrorMessage(
              error,
              "Could not load this category."
            ),
            notFound: false,
          });
        }
      }
    }

    loadCategory();

    return () => {
      active = false;
    };
  }, [categorySlug, retryCount]);

  const requestMatches = requestState.slug === categorySlug;
  const loading = !requestMatches || requestState.loading;
  const categoryData = requestMatches ? requestState.category : null;

  useSeo({
    title: categoryData?.name ? `${categoryData.name} articles` : "Category",
    description: categoryData?.name
      ? `Articles filed under ${categoryData.name}.`
      : "Browse articles by category.",
    canonical: `${window.location.origin}/category/${categorySlug}`,
    noindex: requestState.notFound,
  });

  function retryRequest() {
    setRequestState({
      slug: null,
      loading: true,
      category: null,
      result: null,
      error: null,
      notFound: false,
    });
    setRetryCount((count) => count + 1);
  }

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-6 md:px-10 py-20">
        <ApiStatus loading loadingMessage="Loading category..." />
      </main>
    );
  }

  if (requestState.notFound) {
    return <Navigate to="/404" replace />;
  }

  if (requestState.error || !requestState.category || !requestState.result) {
    return (
      <main className="max-w-7xl mx-auto px-6 md:px-10 py-20">
        <ApiStatus
          error={requestState.error || "Could not load this category."}
          onRetry={retryRequest}
        />
      </main>
    );
  }

  const matchedCategory = requestState.category;
  const categoryArticles = requestState.result.articles;
  const totalArticles = requestState.result.pagination.total;

  return (
    <main className="max-w-7xl mx-auto px-6 md:px-10 py-20">
      {/* Page Header */}
      <div className="mb-14">
        <Link
          to="/articles"
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent transition-colors mb-10"
        >
          <ArrowLeft size={16} />
          All Articles
        </Link>

        <p className="text-xs uppercase tracking-[0.25em] text-accent mb-5">
          Explore by Category
        </p>

        <h1 className="font-serif text-5xl md:text-6xl font-bold capitalize">
          {matchedCategory.name}
        </h1>

        <p className="text-muted mt-5 max-w-xl leading-7">
          {matchedCategory.description ||
            `Explore articles, thoughts and ideas filed under ${matchedCategory.name}.`}
        </p>

        <div className="mt-6 text-sm text-muted">
          {totalArticles}{" "}
          {totalArticles === 1 ? "article" : "articles"} found
        </div>
      </div>

      {/* Filtered Articles */}
      {categoryArticles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categoryArticles.map((article) => (
            <ArticleCard key={article._id} article={article} />
          ))}
        </div>
      ) : (
        <p className="border-t border-border py-8 text-muted">
          No published articles in this category yet.
        </p>
      )}
    </main>
  );
}

export default CategoryPage;
