import { useCallback, useEffect, useState } from "react";

import { apiClient, getApiErrorMessage } from "../../services/api.js";

import CommentForm from "./CommentForm.jsx";
import CommentList from "./CommentList.jsx";

function CommentsSection({ articleId, articleSlug }) {
  const [comments, setComments] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const loadComments = useCallback(
    async (targetPage, append) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError("");

      try {
        const response = await apiClient.get(
          `/articles/${articleId}/comments?page=${targetPage}&limit=20`
        );
        const data = response.data || {};
        const incoming = data.comments || [];

        setComments((current) =>
          append ? [...current, ...incoming] : incoming
        );
        setPage(targetPage);
        setTotalPages(data.pagination?.totalPages || 1);
        setTotal(data.pagination?.total || incoming.length);
      } catch (err) {
        setError(getApiErrorMessage(err, "Could not load comments."));
      } finally {
        if (append) setLoadingMore(false);
        else setLoading(false);
      }
    },
    [articleId]
  );

  useEffect(() => {
    queueMicrotask(() => {
      setComments([]);
      setPage(1);
      setTotalPages(1);
      setTotal(0);
      loadComments(1, false);
    });
  }, [articleId, loadComments]);

  function handleCreated(comment) {
    if (!comment) return;
    setComments((current) => [comment, ...current]);
    setTotal((current) => current + 1);
  }

  function handleUpdated(updated) {
    if (!updated) return;
    setComments((current) =>
      current.map((item) => (item.id === updated.id ? updated : item))
    );
  }

  function handleDeleted(id) {
    setComments((current) => current.filter((item) => item.id !== id));
    setTotal((current) => Math.max(0, current - 1));
  }

  function handleLoadMore() {
    if (page >= totalPages || loadingMore) return;
    loadComments(page + 1, true);
  }

  return (
    <section className="mt-14 border-t border-border pt-7 sm:mt-16">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
          Comments
        </h2>
        <span className="text-sm text-muted">{total}</span>
      </div>

      <div className="mt-6">
        <CommentForm
          articleId={articleId}
          returnTo={`/articles/${articleSlug}`}
          onCreated={handleCreated}
        />
      </div>

      {error && (
        <p className="mt-4 text-sm text-accent" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-6 text-sm text-muted" role="status">
          Loading comments…
        </p>
      ) : (
        <div className="mt-6">
          <CommentList
            comments={comments}
            articleId={articleId}
            onUpdated={handleUpdated}
            onDeleted={handleDeleted}
          />
        </div>
      )}

      {!loading && page < totalPages && (
        <div className="mt-6">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="rounded-full border border-border px-5 py-2 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loadingMore ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </section>
  );
}

export default CommentsSection;

