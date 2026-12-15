import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
} from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/useAuth.js";
import { getApiErrorMessage } from "../../services/api.js";

function Login() {
  const { login, status } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const submittingRef = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = location.state?.from;
  const redirectTo = from?.pathname
    ? `${from.pathname}${from.search || ""}${from.hash || ""}`
    : "/admin/dashboard";

  if (status === "authenticated") {
    return <Navigate to={redirectTo} replace />;
  }

  function validateForm() {
    const errors = {};
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      errors.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      errors.email = "Enter a valid email address.";
    }

    if (!password) {
      errors.password = "Enter your password.";
    }

    return { errors, normalizedEmail };
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    const { errors, normalizedEmail } = validateForm();
    setFieldErrors(errors);
    setServerError("");

    if (Object.keys(errors).length > 0) {
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      await login(normalizedEmail, password);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setServerError(
        getApiErrorMessage(error, "Unable to sign in. Please try again.")
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-paper px-5 py-7 sm:px-8 sm:py-9">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link
          to="/"
          className="font-serif text-2xl font-bold tracking-tight text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          Anshuman<span className="text-accent">.</span>
        </Link>
        <span className="hidden text-[11px] uppercase tracking-[0.2em] text-muted sm:inline">
          Personal Blog · Private Access
        </span>
      </header>

      <div className="mx-auto grid min-h-[calc(100vh-7rem)] w-full max-w-6xl items-center gap-12 py-12 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
        <section className="max-w-xl">
          <p className="mb-6 flex items-center gap-3 text-xs uppercase tracking-[0.26em] text-accent">
            <span className="h-px w-8 bg-accent" />
            The author’s desk
          </p>
          <h1 className="font-serif text-5xl leading-[1.08] tracking-tight text-ink sm:text-6xl lg:text-7xl">
            Welcome
            <br />
            <span className="font-normal italic text-accent">back.</span>
          </h1>
          <p className="mt-7 max-w-md text-base leading-7 text-muted sm:text-lg sm:leading-8">
            Sign in to continue shaping the journal. This space is reserved for
            the author.
          </p>
          <div className="mt-12 hidden items-center gap-4 border-t border-border pt-5 text-xs uppercase tracking-[0.16em] text-muted sm:flex">
            <LockKeyhole size={15} strokeWidth={1.6} aria-hidden="true" />
            <span>Private · Secure · Personal</span>
          </div>
        </section>

        <section className="w-full max-w-lg justify-self-center border border-border bg-surface px-6 py-8 shadow-[0_18px_60px_rgba(32,32,32,0.04)] sm:px-10 sm:py-11 lg:justify-self-end">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted">
            Administrator sign in
          </p>
          <h2 className="mt-3 font-serif text-3xl text-ink sm:text-4xl">
            Your account
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Enter your credentials to access the dashboard.
          </p>

          <form className="mt-8 space-y-5" noValidate onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="admin-email"
                className="mb-2 block text-sm font-medium text-ink"
              >
                Email address
              </label>
              <input
                autoComplete="username"
                autoCapitalize="none"
                id="admin-email"
                name="email"
                type="email"
                inputMode="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setFieldErrors((current) => ({ ...current, email: "" }));
                  setServerError("");
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                className="w-full rounded-none border border-border bg-paper/50 px-4 py-3.5 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus:bg-surface"
                placeholder="you@example.com"
              />
              {fieldErrors.email && (
                <p id="email-error" className="mt-2 text-xs text-accent">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-ink"
                >
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  autoComplete="current-password"
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setFieldErrors((current) => ({ ...current, password: "" }));
                    setServerError("");
                  }}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? "password-error" : undefined
                  }
                  className="w-full rounded-none border border-border bg-paper/50 px-4 py-3.5 pr-12 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus:bg-surface"
                  placeholder="Your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center text-muted transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="password-error" className="mt-2 text-xs text-accent">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {serverError && (
              <p
                role="alert"
                className="border border-accent/25 bg-accent/5 px-4 py-3 text-sm leading-6 text-accent"
              >
                {serverError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting || status === "checking"}
              className="group inline-flex w-full items-center justify-center gap-3 bg-button px-6 py-4 text-sm font-semibold text-buttonText transition-colors hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Signing in…"
                : status === "checking"
                  ? "Checking session…"
                  : "Sign in"}
              {!isSubmitting && (
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              )}
            </button>
          </form>

          <div className="mt-8 border-t border-border pt-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Back to website
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Login;
