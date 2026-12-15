import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { apiClient, getApiErrorMessage } from "../../services/api.js";
import { useReaderAuth } from "../../context/useReaderAuth.js";

function CommentForm({ articleId, onCreated, returnTo }) {
  const navigate = useNavigate();
  const { status } = useReaderAuth();

  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const textareaRef = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const trimmed = content.trim();
    if (trimmed.length < 1) {
      setError("Comment cannot be empty.");
      return;
    }

    if (status !== "authenticated") {
      navigate("/login", { state: { from: { pathname: returnTo } } });
      return;
    }

    setSubmitting(true);

    try {
      const response = await apiClient.post(`/articles/${articleId}/comments`, {
        content: trimmed,
      });
      onCreated(response.data?.comment);
      setContent("");
      if (textareaRef.current) textareaRef.current.focus();
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not post your comment."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <label className="block text-sm font-medium text-ink" htmlFor="comment">
        Leave a comment
      </label>
      <textarea
        ref={textareaRef}
        id="comment"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        maxLength={2000}
        placeholder={
          status === "authenticated"
            ? "Share your thoughts…"
            : "Sign in to join the conversation."
        }
        className="w-full resize-y border border-border bg-paper px-3 py-3 text-sm text-ink outline-none transition-colors focus:border-accent focus:bg-surface"
      />
      {error && (
        <p className="text-sm text-accent" role="alert">
          {error}
        </p>
      )}
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted">{content.length}/2000</span>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-button px-5 py-2 text-sm font-semibold text-buttonText transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Posting…" : "Post comment"}
        </button>
      </div>
    </form>
  );
}

export default CommentForm;
