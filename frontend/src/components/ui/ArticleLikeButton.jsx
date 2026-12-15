import { useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { apiClient, getApiErrorMessage } from "../../services/api.js";
import { useReaderAuth } from "../../context/useReaderAuth.js";

function ArticleLikeButton({ articleId, returnTo }) {
  const navigate = useNavigate();
  const { status } = useReaderAuth();

  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState("");

  const inFlightRef = useRef(false);

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (active) {
        setInitialLoading(true);
        setLiked(false);
        setCount(0);
      }
    });

    apiClient
      .get(`/articles/${articleId}/likes`)
      .then((response) => {
        if (!active) return;
        setLiked(Boolean(response.data?.liked));
        setCount(Number(response.data?.likes) || 0);
      })
      .catch(() => {
        if (!active) return;
      })
      .finally(() => {
        if (active) setInitialLoading(false);
      });

    return () => {
      active = false;
    };
  }, [articleId]);

  async function toggle() {
    if (inFlightRef.current || loading) return;

    if (status !== "authenticated") {
      navigate("/login", {
        state: { from: { pathname: returnTo || window.location.pathname } },
      });
      return;
    }

    inFlightRef.current = true;
    setLoading(true);
    setError("");

    const previousLiked = liked;
    const previousCount = count;
    const nextLiked = !liked;
    const nextCount = liked ? Math.max(0, count - 1) : count + 1;

    setLiked(nextLiked);
    setCount(nextCount);

    try {
      const response = nextLiked
        ? await apiClient.put(`/articles/${articleId}/like`)
        : await apiClient.delete(`/articles/${articleId}/like`);

      if (response.data) {
        setLiked(Boolean(response.data.liked));
        setCount(Number(response.data.likes) || 0);
      }
    } catch (err) {
      setLiked(previousLiked);
      setCount(previousCount);
      setError(getApiErrorMessage(err, "Could not update like."));
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={toggle}
        disabled={loading || initialLoading}
        aria-pressed={liked}
        aria-label={liked ? "Unlike this article" : "Like this article"}
        className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 ${
          liked
            ? "border-accent bg-accentSoft text-accent"
            : "border-border text-ink hover:border-accent hover:text-accent"
        }`}
      >
        <Heart
          size={16}
          aria-hidden="true"
          className={liked ? "fill-accent" : ""}
        />
        <span>{initialLoading ? "…" : count}</span>
      </button>
      {error && (
        <span className="text-xs text-accent" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export default ArticleLikeButton;
