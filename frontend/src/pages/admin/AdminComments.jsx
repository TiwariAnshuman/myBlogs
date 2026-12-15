import { useEffect, useState } from "react";

import { apiClient, getApiErrorMessage } from "../../services/api.js";

function AdminComments() {
  const [comments, setComments] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const [search, setSearch] = useState("");
  const [articleFilter, setArticleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  async function loadComments(targetPage = 1) {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("page", String(targetPage));
      params.set("limit", "20");
      if (search.trim()) params.set("q", search.trim());
      if (articleFilter) params.set("article", articleFilter);

      const response = await apiClient.get(`/admin/comments?${params.toString()}`);
      setComments(response.data?.comments || []);
      setPage(response.data?.pagination?.page || targetPage);
      setTotalPages(response.data?.pagination?.totalPages || 1);
      setTotal(response.data?.pagination?.total || 0);
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not load comments."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // load article list for filter
    apiClient
      .get("/articles?limit=100")
      .then((response) => {
        setArticles(response.data?.data?.articles || response.data?.articles || []);
      })
      .catch(() => setArticles([]));
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      loadComments(1);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleFilter]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    loadComments(1);
  }

  async function confirmDelete() {
    if (!confirmId) return;
    setDeletingId(confirmId);
    try {
      await apiClient.delete(`/admin/comments/${confirmId}`);
      setComments((current) => current.filter((c) => c.id !== confirmId));
      setTotal((current) => Math.max(0, current - 1));
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not delete comment."));
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  }

  return (
    <section className="px-6 py-10 md:px-10">
      <h1 className="font-serif text-3xl text-ink">Comments</h1>
      <p className="mt-2 text-sm text-muted">
        Review and remove inappropriate comments. {total} total.
      </p>

      <form
        className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
        onSubmit={handleSearchSubmit}
      >
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search comment text…"
          className="h-11 flex-1 border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent focus:bg-surface"
        />
        <select
          value={articleFilter}
          onChange={(e) => setArticleFilter(e.target.value)}
          className="h-11 border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent focus:bg-surface"
        >
          <option value="">All articles</option>
          {articles.map((article) => (
            <option key={article._id} value={article._id}>
              {article.title}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="h-11 rounded-full bg-button px-5 text-sm font-semibold text-buttonText transition-colors hover:bg-accent"
        >
          Search
        </button>
      </form>

      {error && (
        <p className="mt-4 text-sm text-accent" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-muted" role="status">
          Loading comments…
        </p>
      ) : comments.length === 0 ? (
        <p className="mt-6 text-sm text-muted">No comments found.</p>
      ) : (
        <>
          <ul className="mt-6 divide-y divide-border">
            {comments.map((comment) => (
              <li key={comment.id} className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      {comment.user?.name || "Reader"}
                      {comment.article?.title && (
                        <span className="ml-2 text-xs font-normal text-muted">
                          on {comment.article.title}
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {comment.createdAt
                        ? new Date(comment.createdAt).toLocaleString()
                        : ""}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-ink">
                      {comment.content}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmId(comment.id)}
                    disabled={deletingId === comment.id}
                    className="shrink-0 text-xs text-muted hover:text-accent disabled:opacity-60"
                  >
                    {deletingId === comment.id ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => loadComments(page - 1)}
                disabled={page <= 1}
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-60"
              >
                Previous
              </button>
              <span className="text-sm text-muted">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => loadComments(page + 1)}
                disabled={page >= totalPages}
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-60"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {confirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay/45 p-4">
          <div className="w-full max-w-sm border border-border bg-surface px-6 py-6">
            <h2 className="font-serif text-xl text-ink">Delete comment?</h2>
            <p className="mt-2 text-sm text-muted">
              This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmId(null)}
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deletingId === confirmId}
                className="rounded-full bg-button px-4 py-2 text-sm font-semibold text-buttonText transition-colors hover:bg-accent disabled:opacity-60"
              >
                {deletingId === confirmId ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminComments;
