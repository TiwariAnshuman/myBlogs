import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  FileText,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../../context/useAuth.js";
import { getApiErrorMessage } from "../../services/api.js";
import { getCategories } from "../../services/categoryService.js";
import {
  deleteArticle,
  getAdminArticles,
  publishArticle,
  unpublishArticle,
} from "../../services/articleService.js";

const PAGE_SIZE = 10;

function formatArticleDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function StatusBadge({ status }) {
  const published = status === "published";

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
        published ? "bg-successBg text-success" : "bg-paper text-muted"
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          published ? "bg-success" : "bg-muted"
        }`}
      />
      {published ? "Published" : "Draft"}
    </span>
  );
}

function ArticleActions({
  article,
  busy,
  busyType,
  onStatusChange,
  onDelete,
}) {
  const published = article.status === "published";

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Link
        to={`/admin/articles/${article._id}/edit`}
        aria-label={`Edit ${article.title}`}
        title="Edit article"
        className="inline-flex h-9 w-9 items-center justify-center text-muted transition-colors hover:bg-paper hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Pencil size={16} aria-hidden="true" />
      </Link>
      <button
        type="button"
        onClick={() =>
          onStatusChange(article, published ? "draft" : "published")
        }
        disabled={busy}
        aria-label={
          busyType === "published"
            ? `Publishing ${article.title}`
            : busyType === "draft"
              ? `Returning ${article.title} to drafts`
              : `${published ? "Unpublish" : "Publish"} ${article.title}`
        }
        title={published ? "Return to draft" : "Publish article"}
        className="inline-flex h-9 w-9 items-center justify-center text-muted transition-colors hover:bg-paper hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busyType === "published" || busyType === "draft" ? (
          <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
        ) : published ? (
          <Undo2 size={16} aria-hidden="true" />
        ) : (
          <Send size={16} aria-hidden="true" />
        )}
      </button>
      <button
        type="button"
        onClick={() => onDelete(article)}
        disabled={busy}
        aria-label={
          busyType === "delete"
            ? `Deleting ${article.title}`
            : `Delete ${article.title}`
        }
        title="Delete article"
        className="inline-flex h-9 w-9 items-center justify-center text-muted transition-colors hover:bg-accentSoft hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busyType === "delete" ? (
          <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
        ) : (
          <Trash2 size={16} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

function ArticleSkeleton() {
  return (
    <div role="status" aria-label="Loading articles" className="space-y-3">
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className="h-[5.25rem] animate-pulse border border-border bg-surface"
        />
      ))}
    </div>
  );
}

function EmptyArticles({ filtered, onClearFilters }) {
  return (
    <div className="border border-border bg-surface px-5 py-12 text-center sm:px-8">
      <span className="mx-auto inline-flex h-12 w-12 items-center justify-center bg-paper text-accent">
        <FileText size={20} aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-serif text-2xl text-ink">
        {filtered ? "No matching articles" : "Your first story starts here"}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
        {filtered
          ? "Try a different search or clear the filters to see your full article library."
          : "There are no articles yet. Create a draft to begin building your journal."}
      </p>
      {filtered ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-5 text-sm font-semibold text-accent transition-colors hover:text-ink"
        >
          Clear filters
        </button>
      ) : (
        <Link
          to="/admin/articles/new"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent transition-colors hover:text-ink"
        >
          <Plus size={16} aria-hidden="true" />
          Write an article
        </Link>
      )}
    </div>
  );
}

function ArticleRow({
  article,
  busy,
  busyType,
  onStatusChange,
  onDelete,
  mobile = false,
}) {
  const tags = Array.isArray(article.tags)
    ? article.tags.map((tag) => tag?.name).filter(Boolean)
    : [];
  const category = article.category?.name || "Uncategorized";

  if (mobile) {
    return (
      <li className="border border-border bg-surface p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={`/admin/articles/${article._id}/edit`}
              className="font-medium leading-6 text-ink hover:text-accent"
            >
              {article.title}
            </Link>
            <p className="mt-1 text-xs text-muted">{category}</p>
          </div>
          <StatusBadge status={article.status} />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.length ? (
            tags.map((tag) => (
              <span
                key={tag}
                className="border border-border px-2 py-1 text-[10px] text-muted"
              >
                {tag}
              </span>
            ))
          ) : (
            <span className="text-xs text-muted">No tags</span>
          )}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-3 text-xs text-muted">
          <span>Created · {formatArticleDate(article.createdAt)}</span>
          <span>Updated · {formatArticleDate(article.updatedAt)}</span>
        </div>
        <div className="mt-2 flex justify-end">
          <ArticleActions
            article={article}
            busy={busy}
            busyType={busyType}
            onStatusChange={onStatusChange}
            onDelete={onDelete}
          />
        </div>
      </li>
    );
  }

  return (
    <tr className="border-t border-border align-middle">
      <td className="max-w-[18rem] px-4 py-4">
        <Link
          to={`/admin/articles/${article._id}/edit`}
          title={article.title}
          className="block truncate font-medium text-ink transition-colors hover:text-accent"
        >
          {article.title}
        </Link>
      </td>
      <td className="px-4 py-4 text-sm text-muted">{category}</td>
      <td className="px-4 py-4">
        <div className="flex max-w-[13rem] flex-wrap gap-1.5">
          {tags.length ? (
            tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="border border-border px-2 py-1 text-[10px] text-muted"
              >
                {tag}
              </span>
            ))
          ) : (
            <span className="text-xs text-muted">—</span>
          )}
          {tags.length > 3 && (
            <span className="px-1 py-1 text-[10px] text-muted">
              +{tags.length - 3}
            </span>
          )}
        </div>
      </td>
      <td className="px-4 py-4">
        <StatusBadge status={article.status} />
      </td>
      <td className="whitespace-nowrap px-4 py-4 text-xs text-muted">
        {formatArticleDate(article.createdAt)}
      </td>
      <td className="whitespace-nowrap px-4 py-4 text-xs text-muted">
        {formatArticleDate(article.updatedAt)}
      </td>
      <td className="px-3 py-3">
        <ArticleActions
          article={article}
          busy={busy}
          busyType={busyType}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
        />
      </td>
    </tr>
  );
}

function AdminArticles() {
  const { checkSession } = useAuth();
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    category: "",
    sort: "newest",
  });
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [articles, setArticles] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [refreshCount, setRefreshCount] = useState(0);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [categoryRetry, setCategoryRetry] = useState(0);
  const [actionState, setActionState] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const actionInProgress = useRef(false);
  const cancelDeleteButton = useRef(null);

  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    filters.status !== "all" ||
    Boolean(filters.category);
  const searchIsSettled = filters.search.trim() === debouncedSearch;

  useEffect(() => {
    const search = filters.search.trim();

    if (!search) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(timeout);
  }, [filters.search]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    getCategories({ signal: controller.signal })
      .then((result) => {
        if (active) {
          setCategories(result);
        }
      })
      .catch((requestError) => {
        if (!active || requestError?.code === "ERR_CANCELED") {
          return;
        }

        if (requestError?.response?.status === 401) {
          void checkSession();
          return;
        }

        setCategoriesError(
          getApiErrorMessage(requestError, "Could not load categories.")
        );
      })
      .finally(() => {
        if (active) {
          setCategoriesLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [categoryRetry, checkSession]);

  useEffect(() => {
    if (!searchIsSettled) {
      return undefined;
    }

    const controller = new AbortController();
    let active = true;
    let keepLoading = false;

    getAdminArticles(
      {
        page,
        limit: PAGE_SIZE,
        status: filters.status,
        category: filters.category || undefined,
        title: debouncedSearch || undefined,
        sort: filters.sort,
      },
      { signal: controller.signal }
    )
      .then((result) => {
        if (!active) {
          return;
        }

        const lastPage = Math.max(1, result.pagination.totalPages);

        if (page > lastPage) {
          keepLoading = true;
          setPage(lastPage);
          return;
        }

        setArticles(result.articles);
        setPagination(result.pagination);
      })
      .catch((requestError) => {
        if (!active || requestError?.code === "ERR_CANCELED") {
          return;
        }

        if (requestError?.response?.status === 401) {
          void checkSession();
          return;
        }

        setArticles([]);
        setError(
          getApiErrorMessage(requestError, "Could not load your articles.")
        );
      })
      .finally(() => {
        if (active && !keepLoading) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    checkSession,
    debouncedSearch,
    filters.category,
    filters.sort,
    filters.status,
    page,
    refreshCount,
    retryCount,
    searchIsSettled,
  ]);

  useEffect(() => {
    if (!pendingDelete) {
      return undefined;
    }

    cancelDeleteButton.current?.focus();
    function handleEscape(event) {
      if (event.key === "Escape" && !actionInProgress.current) {
        setPendingDelete(null);
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [pendingDelete]);

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
    if (key === "search" && !value.trim()) {
      setDebouncedSearch("");
    }
    setPage(1);
    setLoading(true);
    setError("");
    setActionFeedback(null);
  }

  function clearFilters() {
    setFilters({
      search: "",
      status: "all",
      category: "",
      sort: "newest",
    });
    setDebouncedSearch("");
    setPage(1);
    setLoading(true);
    setError("");
    setActionFeedback(null);
  }

  function retryArticles() {
    setLoading(true);
    setError("");
    setRetryCount((count) => count + 1);
  }

  function retryCategories() {
    setCategoriesLoading(true);
    setCategoriesError("");
    setCategoryRetry((count) => count + 1);
  }

  function changePage(nextPage) {
    setLoading(true);
    setPage(nextPage);
  }

  async function handleStatusChange(article, nextStatus) {
    if (actionInProgress.current) {
      return;
    }

    actionInProgress.current = true;
    setActionState({ id: article._id, type: nextStatus });
    setActionFeedback(null);

    try {
      const updatedArticle =
        nextStatus === "published"
          ? await publishArticle(article._id)
          : await unpublishArticle(article._id);

      setArticles((current) =>
        current.map((item) =>
          item._id === updatedArticle._id ? updatedArticle : item
        )
      );
      setActionFeedback({
        type: "success",
        message: `"${article.title}" ${
          nextStatus === "published" ? "published" : "returned to drafts"
        }.`,
      });
      setLoading(true);
      setError("");
      setRefreshCount((count) => count + 1);
    } catch (requestError) {
      if (requestError?.response?.status === 401) {
        void checkSession();
        return;
      }

      setActionFeedback({
        type: "error",
        message: getApiErrorMessage(
          requestError,
          "Could not update this article."
        ),
      });
    } finally {
      actionInProgress.current = false;
      setActionState(null);
    }
  }

  async function handleDelete() {
    if (!pendingDelete || actionInProgress.current) {
      return;
    }

    const article = pendingDelete;
    actionInProgress.current = true;
    setActionState({ id: article._id, type: "delete" });
    setActionFeedback(null);

    try {
      const deletion = await deleteArticle(article._id);
      setArticles((current) =>
        current.filter((item) => item._id !== article._id)
      );
      setPagination((current) => ({
        ...current,
        total: Math.max(0, current.total - 1),
      }));
      setPendingDelete(null);
      setActionFeedback({
        type: "success",
        message: deletion.imageCleanup?.failed?.length
          ? `"${article.title}" was deleted, but some associated images could not be removed.`
          : `"${article.title}" was deleted.`,
      });
      setLoading(true);
      setError("");
      setRefreshCount((count) => count + 1);
    } catch (requestError) {
      if (requestError?.response?.status === 401) {
        void checkSession();
        return;
      }

      setActionFeedback({
        type: "error",
        message: getApiErrorMessage(
          requestError,
          "Could not delete this article."
        ),
      });
    } finally {
      actionInProgress.current = false;
      setActionState(null);
    }
  }

  const tableRows = articles.map((article) => (
    <ArticleRow
      key={article._id}
      article={article}
      busy={Boolean(actionState)}
      busyType={
        actionState?.id === article._id ? actionState.type : undefined
      }
      onStatusChange={handleStatusChange}
      onDelete={setPendingDelete}
    />
  ));
  const mobileRows = articles.map((article) => (
    <ArticleRow
      key={article._id}
      article={article}
      busy={Boolean(actionState)}
      busyType={
        actionState?.id === article._id ? actionState.type : undefined
      }
      onStatusChange={handleStatusChange}
      onDelete={setPendingDelete}
      mobile
    />
  ));

  return (
    <div className="space-y-7 sm:space-y-9">
      <section className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-accent">
            The journal
          </p>
          <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
            Article library
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
            Review drafts, keep published stories in order, and make room for
            what you want to write next.
          </p>
        </div>
        <Link
          to="/admin/articles/new"
          className="inline-flex w-fit items-center gap-2 bg-button px-5 py-3 text-sm font-semibold text-buttonText transition-colors hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Plus size={17} aria-hidden="true" />
          New article
        </Link>
      </section>

      {actionFeedback && (
        <p
          role={actionFeedback.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2 border px-4 py-3 text-sm ${
            actionFeedback.type === "error"
              ? "border-dangerBorder bg-accentSoft text-accent"
              : "border-successBorder bg-successBg text-success"
          }`}
        >
          {actionFeedback.type === "error" ? (
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          ) : (
            <FileText size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          )}
          {actionFeedback.message}
        </p>
      )}

      <section
        aria-label="Article filters"
        className="border border-border bg-surface p-4 sm:p-5"
      >
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(14rem,1.7fr)_minmax(10rem,1fr)_minmax(11rem,1fr)_minmax(11rem,1fr)_auto]">
          <label className="relative block">
            <span className="sr-only">Search article titles</span>
            <Search
              size={17}
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={filters.search}
              onChange={(event) => updateFilter("search", event.target.value)}
              placeholder="Search by title"
              className="h-11 w-full border border-border bg-paper pl-10 pr-3 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-accent focus:bg-surface"
            />
          </label>

          <label>
            <span className="sr-only">Filter by status</span>
            <select
              value={filters.status}
              onChange={(event) => updateFilter("status", event.target.value)}
              className="h-11 w-full border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent focus:bg-surface"
            >
              <option value="all">All statuses</option>
              <option value="draft">Drafts</option>
              <option value="published">Published</option>
            </select>
          </label>

          <label>
            <span className="sr-only">Filter by category</span>
            <select
              value={filters.category}
              onChange={(event) => updateFilter("category", event.target.value)}
              disabled={categoriesLoading || Boolean(categoriesError)}
              className="h-11 w-full border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent focus:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="sr-only">Sort articles</span>
            <select
              value={filters.sort}
              onChange={(event) => updateFilter("sort", event.target.value)}
              className="h-11 w-full border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent focus:bg-surface"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>

          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasActiveFilters && filters.sort === "newest"}
            className="inline-flex h-11 items-center justify-center gap-2 border border-border px-4 text-sm text-muted transition-colors hover:border-ink hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45"
          >
            <X size={15} aria-hidden="true" />
            Clear filters
          </button>
        </div>
        {categoriesError && (
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-accent">
            <span role="alert">{categoriesError}</span>
            <button
              type="button"
              onClick={retryCategories}
              className="font-semibold underline underline-offset-2"
            >
              Retry
            </button>
          </div>
        )}
      </section>

      <section aria-label="Article list">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl text-ink">All articles</h2>
            <p className="mt-1 text-xs text-muted">
              {pagination.total} {pagination.total === 1 ? "article" : "articles"}
              {loading ? " · Updating…" : ""}
            </p>
          </div>
          {error && (
            <button
              type="button"
              onClick={retryArticles}
              className="text-sm font-semibold text-accent underline underline-offset-4 hover:text-ink"
            >
              Try again
            </button>
          )}
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-3 border border-dangerBorder bg-surface px-5 py-5 text-sm text-accent"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p>{error}</p>
              <button
                type="button"
                onClick={retryArticles}
                className="mt-2 font-semibold underline underline-offset-2"
              >
                Retry loading articles
              </button>
            </div>
          </div>
        ) : loading && articles.length === 0 ? (
          <ArticleSkeleton />
        ) : articles.length === 0 ? (
          <EmptyArticles
            filtered={hasActiveFilters}
            onClearFilters={clearFilters}
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto border border-border bg-surface lg:block">
              <table className="w-full min-w-[1050px] border-collapse text-left">
                <thead className="bg-toolbar">
                  <tr className="text-[10px] uppercase tracking-[0.14em] text-muted">
                    <th scope="col" className="px-4 py-3 font-semibold">Title</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Tags</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Created</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Updated</th>
                    <th scope="col" className="px-3 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>{tableRows}</tbody>
              </table>
            </div>
            <ul className="space-y-3 lg:hidden">{mobileRows}</ul>
          </>
        )}

        {!error && (
          <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted" aria-live="polite">
              {pagination.total} {pagination.total === 1 ? "article" : "articles"}
              {" · "}Page {page} of {Math.max(1, pagination.totalPages)}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changePage(Math.max(1, page - 1))}
                disabled={page <= 1 || loading}
                className="inline-flex h-10 items-center gap-1 border border-border px-3 text-sm text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft size={16} aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => changePage(page + 1)}
                disabled={page >= Math.max(1, pagination.totalPages) || loading}
                className="inline-flex h-10 items-center gap-1 border border-border px-3 text-sm text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      {pendingDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-overlay/45 p-4"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !actionInProgress.current
            ) {
              setPendingDelete(null);
            }
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-article-title"
            aria-describedby="delete-article-description"
            className="w-full max-w-md border border-border bg-surface p-6 shadow-xl sm:p-8"
          >
            <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
              Delete article
            </p>
            <h2
              id="delete-article-title"
              className="mt-3 font-serif text-2xl text-ink"
            >
              Are you sure?
            </h2>
            <p
              id="delete-article-description"
              className="mt-3 break-words text-sm leading-6 text-muted"
            >
              “{pendingDelete.title}” will be permanently deleted. This cannot
              be undone.
            </p>
            {actionFeedback?.type === "error" && (
              <p role="alert" className="mt-4 text-sm text-accent">
                {actionFeedback.message}
              </p>
            )}
            <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                ref={cancelDeleteButton}
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={Boolean(actionState)}
                className="h-11 border border-border px-4 text-sm font-medium text-ink transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={Boolean(actionState)}
                className="inline-flex h-11 items-center justify-center gap-2 bg-accent px-4 text-sm font-semibold text-buttonText transition-colors hover:bg-button disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 size={15} aria-hidden="true" />
                {actionState?.type === "delete"
                  ? "Deleting…"
                  : "Delete article"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminArticles;
