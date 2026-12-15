import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  FileText,
  FolderOpen,
  PenLine,
  Send,
} from "lucide-react";
import { Link } from "react-router-dom";

import QuickActions from "../../components/admin/QuickActions.jsx";
import RecentArticles from "../../components/admin/RecentArticles.jsx";
import StatCard from "../../components/admin/StatCard.jsx";
import { useAuth } from "../../context/useAuth.js";
import { getApiErrorMessage } from "../../services/api.js";
import { getDashboardOverview } from "../../services/adminService.js";

function getGreeting(hour) {
  if (hour < 12) {
    return "Good morning";
  }

  if (hour < 18) {
    return "Good afternoon";
  }

  return "Good evening";
}

function Dashboard() {
  const { admin, checkSession } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const retryDashboard = useCallback(() => {
    setDashboard(null);
    setError("");
    setLoading(true);
    setRetryCount((count) => count + 1);
  }, []);

  useEffect(() => {
    let active = true;

    getDashboardOverview()
      .then((result) => {
        if (active) {
          setDashboard(result);
          setError("");
        }
      })
      .catch((requestError) => {
        if (!active) {
          return;
        }

        if (requestError?.response?.status === 401) {
          void checkSession();
          return;
        }

        setDashboard(null);
        setError(
          getApiErrorMessage(
            requestError,
            "Could not load the dashboard overview."
          )
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [retryCount, checkSession]);

  const stats = dashboard?.stats;
  const statCards = [
    {
      label: "Total articles",
      value: stats?.articles,
      detail: "Drafts and published stories",
      icon: FileText,
    },
    {
      label: "Published",
      value: stats?.published,
      detail: "Stories available to readers",
      icon: Send,
    },
    {
      label: "Drafts",
      value: stats?.drafts,
      detail: "Stories still in progress",
      icon: PenLine,
    },
    {
      label: "Categories",
      value: stats?.categories,
      detail: "Ways to organize the journal",
      icon: FolderOpen,
    },
  ];

  return (
    <div className="space-y-9 sm:space-y-11">
      <section className="relative overflow-hidden border-b border-border pb-8 sm:pb-10">
        <div className="relative z-10 max-w-3xl">
          <p className="text-[10px] uppercase tracking-[0.23em] text-accent">
            Your editorial space
          </p>
          <h2 className="mt-4 font-serif text-4xl leading-tight tracking-tight text-ink sm:text-5xl">
            {getGreeting(new Date().getHours())},{" "}
            <span className="font-normal italic text-accent">
              {admin?.email}
            </span>
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
            A quiet place to gather your thoughts, shape new stories and keep
            your journal in order.
          </p>
          <Link
            to="/admin/articles/new"
            className="mt-6 inline-flex items-center gap-3 bg-button px-5 py-3.5 text-sm font-semibold text-buttonText transition-colors hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <PenLine size={16} aria-hidden="true" />
            Write new article
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -top-20 hidden select-none font-serif text-[18rem] leading-none text-ink/60 lg:block"
        >
          A.
        </span>
      </section>

      <section aria-labelledby="overview-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
              At a glance
            </p>
            <h2
              id="overview-heading"
              className="mt-2 font-serif text-2xl text-ink"
            >
              Your journal
            </h2>
          </div>
          <p className="text-xs text-muted">
            {loading ? "Updating overview…" : "Current totals"}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => (
            <StatCard
              key={card.label}
              {...card}
              loading={loading}
              error={Boolean(error)}
            />
          ))}
        </div>
        <p className="mt-3 text-xs leading-5 text-muted">
          Counts are drawn from the existing admin article list and categories
          API; there is no separate dashboard statistics endpoint.
        </p>
      </section>

      <RecentArticles
        articles={dashboard?.recentArticles ?? []}
        loading={loading}
        error={error}
        onRetry={retryDashboard}
      />

      <QuickActions />
    </div>
  );
}

export default Dashboard;
