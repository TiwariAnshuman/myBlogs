import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { getApiErrorMessage } from "../../services/api.js";
import { useReaderAuth } from "../../context/useReaderAuth.js";

function Login() {
  const { login } = useReaderAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email, password);
      const redirectTo = location.state?.from?.pathname || "/profile";
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Invalid email or password."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-6 py-16">
      <section className="w-full border border-border bg-surface px-7 py-9 sm:px-10">
        <p className="text-xs uppercase tracking-[0.22em] text-accent">
          Reader account
        </p>
        <h1 className="mt-4 font-serif text-3xl text-ink">
          Sign in
        </h1>
        <p className="mt-2 text-sm text-muted">
          Sign in to like and comment on articles.
        </p>

        <form className="mt-7 space-y-4" onSubmit={onSubmit}>
          <div>
            <label className="block text-sm font-medium text-ink" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-2 h-11 w-full border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent focus:bg-surface"
            />
          </div>

          <div>
            <label
              className="block text-sm font-medium text-ink"
              htmlFor="password"
            >
              Password
            </label>
            <div className="relative mt-2">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-11 w-full border border-border bg-paper px-3 pr-12 text-sm text-ink outline-none focus:border-accent focus:bg-surface"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted hover:text-ink"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-accent" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-button px-6 py-3 text-sm font-semibold text-buttonText transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-sm text-muted">
          New here?{" "}
          <Link to="/register" className="text-accent hover:text-ink">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
