function ApiStatus({ loading, error, onRetry, loadingMessage = "Loading..." }) {
  if (loading) {
    return (
      <p role="status" className="py-8 text-sm text-muted">
        {loadingMessage}
      </p>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="my-8 border border-border bg-surface/60 px-6 py-5"
      >
        <p className="text-sm leading-6 text-muted">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 text-sm font-semibold text-accent underline underline-offset-4 hover:text-ink"
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  return null;
}

export default ApiStatus;
