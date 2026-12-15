import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ArticleCard from "../components/ui/ArticleCard";
import ApiStatus from "../components/ui/ApiStatus";
import Pagination from "../components/ui/Pagination";
import { getApiErrorMessage, getArticles } from "../api";

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const pageParam = searchParams.get("page");
  const parsedPage = pageParam === null ? 1 : Number(pageParam);
  const currentPage =
    Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const requestKey = `${query}:${currentPage}`;
  const [retryCount, setRetryCount] = useState(0);
  const [requestState, setRequestState] = useState({
    key: null,
    loading: false,
    result: null,
    error: null,
  });

  useEffect(() => {
    if (!query) {
      return undefined;
    }

    let active = true;

    getArticles({ search: query, page: currentPage, limit: 6 })
      .then((result) => {
        if (!active) {
          return;
        }

        const totalPages = result.pagination.totalPages;
        const validPage =
          totalPages === 0 ? 1 : Math.min(currentPage, totalPages);

        if (validPage !== currentPage) {
          setSearchParams(
            validPage === 1
              ? { q: query }
              : { q: query, page: String(validPage) }
          );
          return;
        }

        setRequestState({
          key: requestKey,
          loading: false,
          result,
          error: null,
        });
      })
      .catch((error) => {
        if (active) {
          setRequestState({
            key: requestKey,
            loading: false,
            result: null,
            error: getApiErrorMessage(error, "Could not search articles."),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [query, currentPage, retryCount, requestKey, setSearchParams]);

  const requestMatches = requestState.key === requestKey;
  const loading = Boolean(query) && (!requestMatches || requestState.loading);
  const error = requestMatches ? requestState.error : null;
  const result = requestMatches ? requestState.result : null;
  const results = result?.articles ?? [];

  function handleSearchSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextQuery = String(formData.get("q") ?? "").trim();

    if (nextQuery) {
      setSearchParams({ q: nextQuery });
    } else {
      setSearchParams({});
    }
  }

  function clearSearch() {
    setSearchParams({});
  }

  function goToPage(page) {
    setSearchParams(
      page === 1 ? { q: query } : { q: query, page: String(page) }
    );
  }

  function retryRequest() {
    setRequestState({
      key: null,
      loading: true,
      result: null,
      error: null,
    });
    setRetryCount((count) => count + 1);
  }

  return (
    <main className="max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-20">
      <p className="text-xs uppercase tracking-[0.25em] text-accent mb-5">
        The Journal
      </p>
      <h1 className="font-serif text-4xl md:text-5xl font-bold">
        Search Articles
      </h1>
      <p className="text-muted mt-5 mb-8 max-w-xl leading-7">
        Search article titles, excerpts, categories and content.
      </p>

      <form
        key={query}
        role="search"
        onSubmit={handleSearchSubmit}
        className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <label htmlFor="article-search-input" className="sr-only">
          Search articles
        </label>
        <input
          id="article-search-input"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Try a topic or keyword..."
          className="min-w-0 w-full max-w-2xl rounded-full border border-border bg-surface px-5 py-3 text-sm text-ink outline-none focus:border-accent"
        />
        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-full bg-button px-6 py-3 text-sm font-semibold text-buttonText transition hover:bg-accent"
          >
            Search
          </button>
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className="rounded-full border border-border px-6 py-3 text-sm font-semibold text-ink transition hover:border-ink"
            >
              Clear search
            </button>
          )}
        </div>
      </form>

      {query && (
        <ApiStatus
          loading={loading}
          error={error}
          onRetry={retryRequest}
          loadingMessage="Searching articles..."
        />
      )}

      {query ? (
        !loading && !error && results.length > 0 ? (
          <>
            <p className="mb-8 text-sm text-muted" aria-live="polite">
              {result.pagination.total}{" "}
              {result.pagination.total === 1 ? "article" : "articles"} found
              for “{query}” · Page {result.pagination.page} of{" "}
              {result.pagination.totalPages}
            </p>
            <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {results.map((article) => (
                <ArticleCard key={article._id} article={article} />
              ))}
            </div>
            <Pagination
              page={result.pagination.page}
              totalPages={result.pagination.totalPages}
              onPageChange={goToPage}
              ariaLabel="Search result pages"
            />
          </>
        ) : !loading && !error ? (
          <div className="border-t border-border py-10" aria-live="polite">
            <h2 className="font-serif text-2xl font-semibold">
              No articles found
            </h2>
            <p className="mt-3 text-muted leading-7">
              We couldn’t find any articles matching “{query}”. Try another
              keyword or clear your search.
            </p>
            <button
              type="button"
              onClick={clearSearch}
              className="mt-5 text-sm font-semibold text-accent underline underline-offset-4 hover:text-ink"
            >
              Clear search
            </button>
          </div>
        ) : null
      ) : (
        <p className="border-t border-border py-8 text-muted">
          Enter a keyword to find an article, or{" "}
          <Link
            to="/articles"
            className="font-semibold text-accent underline underline-offset-4 hover:text-ink"
          >
            browse all articles
          </Link>
          .
        </p>
      )}
    </main>
  );
}

export default SearchPage;
