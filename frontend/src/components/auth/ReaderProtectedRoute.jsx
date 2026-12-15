import { Navigate, useLocation } from "react-router-dom";

import { useReaderAuth } from "../../context/useReaderAuth.js";

function ReaderProtectedRoute({ children }) {
  const { status, sessionError, checkSession } = useReaderAuth();
  const location = useLocation();

  if (status === "checking") {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-paper px-6"
        role="status"
      >
        <div className="text-center">
          <span className="mx-auto mb-5 block h-8 w-8 animate-spin rounded-full border-2 border-border border-t-accent" />
          <p className="text-sm text-muted">Checking your session…</p>
        </div>
      </main>
    );
  }

  if (status === "unavailable") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paper px-6 py-12">
        <section className="w-full max-w-md border border-border bg-surface px-7 py-9 sm:px-10">
          <p className="text-xs uppercase tracking-[0.22em] text-accent">
            Reader account
          </p>
          <h1 className="mt-4 font-serif text-3xl text-ink">
            Session unavailable
          </h1>
          <p className="mt-4 text-sm leading-6 text-muted" role="alert">
            {sessionError}
          </p>
          <button
            type="button"
            onClick={() => void checkSession()}
            className="mt-7 rounded-full bg-button px-6 py-3 text-sm font-semibold text-buttonText transition-colors hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  if (status !== "authenticated") {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return children;
}

export default ReaderProtectedRoute;
