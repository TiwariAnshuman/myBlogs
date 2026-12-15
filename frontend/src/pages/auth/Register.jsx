import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { getApiErrorMessage } from "../../services/api.js";
import { useReaderAuth } from "../../context/useReaderAuth.js";

function Register() {
  const { login } = useReaderAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      const { registerReader } = await import("../../services/userService.js");
      await registerReader({ name, email, password });
      await login(email, password);
      navigate("/profile", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not create your account."));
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
          Create your account
        </h1>
        <p className="mt-2 text-sm text-muted">
          Join to like and comment on articles.
        </p>

        <form className="mt-7 space-y-4" onSubmit={onSubmit}>
          <div>
            <label className="block text-sm font-medium text-ink" htmlFor="name">
              Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-2 h-11 w-full border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent focus:bg-surface"
            />
          </div>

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
            <label className="block text-sm font-medium text-ink" htmlFor="password">
              Password
            </label>
            <div className="relative mt-2">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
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

          <div>
            <label
              className="block text-sm font-medium text-ink"
              htmlFor="confirmPassword"
            >
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
              className="mt-2 h-11 w-full border border-border bg-paper px-3 text-sm text-ink outline-none focus:border-accent focus:bg-surface"
            />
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
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-sm text-muted">
          Already have an account?{" "}
          <Link to="/login" className="text-accent hover:text-ink">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}

export default Register;
