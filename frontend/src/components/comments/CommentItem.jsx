import { useState } from "react";

import { apiClient, getApiErrorMessage } from "../../services/api.js";
import { useReaderAuth } from "../../context/useReaderAuth.js";

function formatDate(value) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

function CommentItem({ comment, onUpdated, onDeleted }) {
  const { user, status } = useReaderAuth();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.content);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const isOwner = status === "authenticated" && user?.id === comment.user?.id;

  async function handleSave(event) {
    event.preventDefault();
    setError("");

    const trimmed = draft.trim();
    if (!trimmed) {
      setError("Comment cannot be empty.");
      return;
    }

    setSaving(true);

    try {
      const response = await apiClient.patch(`/comments/${comment.id}`, {
        content: trimmed,
      });
      onUpdated(response.data?.comment ?? { ...comment, content: trimmed });
      setEditing(false);
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not update comment."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this comment?")) return;

    setDeleting(true);
    setError("");

    try {
      await apiClient.delete(`/comments/${comment.id}`);
      onDeleted(comment.id);
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not delete comment."));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <li className="border-b border-border py-5 last:border-b-0">
      <div className="flex items-start gap-3">
        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border bg-paper">
          {comment.user?.avatar ? (
            <img
              src={comment.user.avatar}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-serif text-sm text-accent">
              {(comment.user?.name || "?").charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-ink">
              {comment.user?.name || "Reader"}
            </span>
            <span className="text-xs text-muted">
              {formatDate(comment.createdAt)}
            </span>
          </div>

          {editing ? (
            <form className="mt-3 space-y-2" onSubmit={handleSave}>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={3}
                maxLength={2000}
                className="w-full resize-y border border-border bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-accent focus:bg-surface"
              />
              {error && (
                <p className="text-sm text-accent" role="alert">
                  {error}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-button px-4 py-1.5 text-xs font-semibold text-buttonText transition-colors hover:bg-accent disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setDraft(comment.content);
                    setError("");
                  }}
                  className="rounded-full border border-border px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-ink">
                {comment.content}
              </p>
              {error && (
                <p className="mt-2 text-sm text-accent" role="alert">
                  {error}
                </p>
              )}
              {isOwner && (
                <div className="mt-3 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="text-xs text-muted hover:text-accent"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="text-xs text-muted hover:text-accent disabled:opacity-60"
                  >
                    {deleting ? "Deleting…" : "Delete"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </li>
  );
}

export default CommentItem;
