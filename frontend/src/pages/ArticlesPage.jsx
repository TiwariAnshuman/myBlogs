import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ArticleCard from "../components/ui/ArticleCard";
import ApiStatus from "../components/ui/ApiStatus";
import Pagination from "../components/ui/Pagination";
import { getApiErrorMessage, getArticles } from "../api";
import useScrollReveal from "../hooks/useScrollReveal";

function ArticlesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const pageParam = searchParams.get("page");
  const parsedPage = pageParam === null ? 1 : Number(pageParam);
  const currentPage =
    Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const [retryCount, setRetryCount] = useState(0);
  const pageRef = useRef(null);
  const requestKey = `${query}:${currentPage}`;
  const [requestState, setRequestState] = useState({
    key: null,
    loading: true,
    data: null,
    error: null,
  });

  useScrollReveal(
    pageRef,
    `${requestKey}:${requestState.key === requestKey ? "ready" : "loading"}`
  );

  useEffect(() => {
    let active = true;

    getArticles({
      page: currentPage,
      limit: 9,
      ...(query ? { search: query } : {}),
    })
      .then((result) => {
        if (!active) {
          return;
        }

        const totalPages = result.pagination.totalPages;
        const validPage =
          totalPages === 0 ? 1 : Math.min(currentPage, totalPages);

        if (validPage !== currentPage) {
          const nextParams = {};
          if (query) {
            nextParams.q = query;
          }
          if (validPage > 1) {
            nextParams.page = String(validPage);
          }
          setSearchParams(nextParams);
          return;
        }

        setRequestState({
          key: requestKey,
          loading: false,
          data: result,
          error: null,
        });
      })
      .catch((error) => {
        if (active) {
          setRequestState({
            key: requestKey,
            loading: false,
            data: null,
            error: getApiErrorMessage(error, "Could not load articles."),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [currentPage, query, requestKey, retryCount, setSearchParams]);

  const currentRequest =
    requestState.key === requestKey ? requestState : null;
  const loading = !currentRequest || currentRequest.loading;
  const error = currentRequest?.error;
  const result = currentRequest?.data;
  const articles = result?.articles ?? [];
  const pagination = result?.pagination;

  function goToPage(page) {
    const nextParams = {};
    if (query) {
      nextParams.q = query;
    }
    if (page > 1) {
      nextParams.page = String(page);
    }
    setSearchParams(nextParams);
  }

  function submitSearch(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextQuery = String(formData.get("search") ?? "").trim();
    setSearchParams(nextQuery ? { q: nextQuery } : {});
  }

  function clearSearch() {
    setSearchParams({});
  }

  function retryRequest() {
    setRequestState({
      key: null,
      loading: true,
      data: null,
      error: null,
    });
    setRetryCount((count) => count + 1);
  }

  return (
    <main
      ref={pageRef}
      className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16"
    >
      <header className="mb-8" data-scroll-reveal>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          The journal
        </p>
        <h1 className="font-serif text-4xl font-semibold leading-tight sm:text-5xl">
          All Articles
        </h1>
        <p className="mt-4 max-w-xl leading-7 text-muted">
          Notes, ideas, experiments, and things I&apos;ve learned along the way.
        </p>
        {pagination && (
          <p className="mt-3 text-sm text-muted" aria-live="polite">
            {pagination.total} published{" "}
            {pagination.total === 1 ? "article" : "articles"}
            {query ? ` matching “${query}”` : ""}
          </p>
        )}
      </header>

      <form
        key={query}
        role="search"
        onSubmit={submitSearch}
        className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <label htmlFor="archive-search" className="sr-only">
          Search article titles and excerpts
        </label>
        <input
          id="archive-search"
          name="search"
          type="search"
          maxLength={120}
          defaultValue={query}
          placeholder="Search articles..."
          className="min-w-0 w-full max-w-xl rounded-full border border-border bg-surface px-5 py-3 text-sm text-ink outline-none transition-colors focus:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        />
        <div className="flex gap-3">
          <button
            type="submit"
            className="min-h-11 rounded-full bg-button px-5 py-3 text-sm font-semibold text-buttonText transition-colors hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Search
          </button>
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className="min-h-11 rounded-full border border-border px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Clear
            </button>
          )}
        </div>
      </form>

      <ApiStatus
        loading={loading}
        error={error}
        onRetry={retryRequest}
        loadingMessage={query ? "Searching articles..." : "Loading articles..."}
      />

      {!loading && !error && result && (
        <>
          {articles.length > 0 ? (
            <>
              <p className="mb-6 text-sm text-muted">
                Showing {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(
                  pagination.page * pagination.limit,
                  pagination.total
                )}{" "}
                of {pagination.total}
              </p>
              <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {articles.map((article) => (
                  <ArticleCard
                    key={article._id}
                    article={article}
                    reveal
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="border-t border-border py-8" aria-live="polite">
              <h2 className="font-serif text-2xl font-semibold text-ink">
                {query ? "No matching articles" : "No articles published yet"}
              </h2>
              {query && (
                <p className="mt-2 text-sm leading-6 text-muted">
                  Try a different search term or clear your search.
                </p>
              )}
            </div>
          )}

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={goToPage}
            ariaLabel="Article archive pages"
          />
        </>
      )}
    </main>
  );
}

export default ArticlesPage;
