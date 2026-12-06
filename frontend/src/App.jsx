
import { lazy, Suspense, useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Routes,
  Route,
  useSearchParams,
} from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

import Hero from "./components/home/Hero";
import FeaturedArticle from "./components/home/FeaturedArticle";
import LatestArticles from "./components/home/LatestArticles";
import CategorySection from "./components/home/CategorySection";
import AboutPreview from "./components/home/AboutPreview";
import ClosingCTA from "./components/home/ClosingCTA";

import ArticleDetail from "./pages/ArticleDetail";
import CategoryPage from "./pages/CategoryPage";
import SearchPage from "./pages/SearchPage";
import NotFoundPage from "./pages/NotFoundPage";
import ArticleCard from "./components/ui/ArticleCard";
import ApiStatus from "./components/ui/ApiStatus";
import Pagination from "./components/ui/Pagination";
import { getApiErrorMessage, getArticles } from "./api";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AdminLayout from "./components/admin/AdminLayout";
import Login from "./pages/admin/Login";
import Dashboard from "./pages/admin/Dashboard";
import AdminArticlesPage from "./pages/admin/Articles.jsx";
import AdminPlaceholder from "./pages/admin/AdminPlaceholder";
import Categories from "./pages/admin/Categories.jsx";
import Tags from "./pages/admin/Tags.jsx";

const ArticleEditor = lazy(() => import("./pages/admin/ArticleEditor.jsx"));
const ArticlePreview = lazy(() => import("./pages/admin/ArticlePreview.jsx"));

function AdminEditorFallback() {
  return (
    <div role="status" className="animate-pulse border border-border bg-white p-8 text-sm text-muted">
      Opening the writing desk…
    </div>
  );
}

// HOME PAGE
function Home() {
  const [retryCount, setRetryCount] = useState(0);
  const [articleState, setArticleState] = useState({
    loading: true,
    articles: [],
    error: null,
  });

  useEffect(() => {
    let active = true;

    getArticles({ limit: 4 })
      .then((result) => {
        if (active) {
          setArticleState({
            loading: false,
            articles: result.articles,
            error: null,
          });
        }
      })
      .catch((error) => {
        if (active) {
          setArticleState({
            loading: false,
            articles: [],
            error: getApiErrorMessage(
              error,
              "Could not load the latest articles."
            ),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  function retryArticles() {
    setArticleState({ loading: true, articles: [], error: null });
    setRetryCount((count) => count + 1);
  }

  return (
    <>
      <Hero />
      {articleState.loading || articleState.error ? (
        <section className="max-w-7xl mx-auto px-6 md:px-10 py-8 border-t border-border">
          <ApiStatus
            loading={articleState.loading}
            error={articleState.error}
            onRetry={retryArticles}
            loadingMessage="Loading the latest stories..."
          />
        </section>
      ) : (
        <>
          <FeaturedArticle article={articleState.articles[0]} />
          <LatestArticles articles={articleState.articles.slice(1, 4)} />
        </>
      )}
      <CategorySection />
      <AboutPreview />
      <ClosingCTA />
    </>
  );
}

// ARTICLES ARCHIVE
function Articles() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = searchParams.get("page");
  const parsedPage = pageParam === null ? 1 : Number(pageParam);
  const currentPage =
    Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const [retryCount, setRetryCount] = useState(0);
  const [requestState, setRequestState] = useState({
    page: null,
    loading: true,
    data: null,
    error: null,
  });

  useEffect(() => {
    let active = true;

    getArticles({ page: currentPage, limit: 6 })
      .then((result) => {
        if (!active) {
          return;
        }

        const totalPages = result.pagination.totalPages;
        const validPage =
          totalPages === 0 ? 1 : Math.min(currentPage, totalPages);

        if (validPage !== currentPage) {
          setSearchParams(validPage === 1 ? {} : { page: String(validPage) });
          return;
        }

        setRequestState({
          page: currentPage,
          loading: false,
          data: result,
          error: null,
        });
      })
      .catch((error) => {
        if (active) {
          setRequestState({
            page: currentPage,
            loading: false,
            data: null,
            error: getApiErrorMessage(error, "Could not load articles."),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [currentPage, retryCount, setSearchParams]);

  const currentRequest =
    requestState.page === currentPage ? requestState : null;
  const loading = !currentRequest || currentRequest.loading;
  const error = currentRequest?.error;
  const result = currentRequest?.data;
  const articles = result?.articles ?? [];
  const pagination = result?.pagination;

  function goToPage(page) {
    setSearchParams(page === 1 ? {} : { page: String(page) });
  }

  function retryRequest() {
    setRequestState({
      page: null,
      loading: true,
      data: null,
      error: null,
    });
    setRetryCount((count) => count + 1);
  }

  return (
    <main className="max-w-7xl mx-auto px-6 md:px-10 py-20">
      <p className="text-xs uppercase tracking-[0.25em] text-accent mb-5">
        The Journal
      </p>

      <h1 className="font-serif text-5xl md:text-6xl font-bold">
        All Articles
      </h1>

      <p className="text-muted mt-5 mb-12 max-w-xl leading-7">
        Thoughts, experiences, ideas and everything worth sharing.
      </p>

      <ApiStatus
        loading={loading}
        error={error}
        onRetry={retryRequest}
        loadingMessage="Loading articles..."
      />

      {!loading && !error && pagination && (
        <>
          {pagination.total > 0 && (
            <p className="mb-8 text-sm text-muted" aria-live="polite">
              Showing {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
              of {pagination.total} articles · Page {pagination.page} of{" "}
              {pagination.totalPages}
            </p>
          )}

          {articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
              {articles.map((article) => (
                <ArticleCard key={article._id} article={article} />
              ))}
            </div>
          ) : (
            <p className="border-t border-border py-8 text-muted">
              No published articles yet.
            </p>
          )}

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={goToPage}
            ariaLabel="Article archive pages"
          />
        </>
      )}
    </main>
  );
}

// ABOUT PAGE
function About() {
  return (
    <main className="max-w-4xl mx-auto px-6 md:px-10 py-24">
      <p className="uppercase tracking-[0.3em] text-xs text-accent mb-5">
        A Little Introduction
      </p>

      <h1 className="font-serif text-5xl md:text-7xl font-bold">
        Hello, I'm Anshuman.
      </h1>

      <div className="mt-10 space-y-6 text-muted text-lg leading-8">
        <p>
          Welcome to my personal corner of the internet.
          This is where I share ideas, experiences,
          observations and things I find interesting.
        </p>

        <p>
          I enjoy exploring technology, learning new things,
          experimenting with ideas and understanding
          how the world works.
        </p>
      </div>
    </main>
  );
}

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
}

// MAIN APP
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/articles/:slug" element={<ArticleDetail />} />
          <Route path="/category/:category" element={<CategoryPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="/admin/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="articles" element={<AdminArticlesPage />} />
          <Route
            path="articles/new"
            element={
              <Suspense fallback={<AdminEditorFallback />}>
                <ArticleEditor />
              </Suspense>
            }
          />
          <Route
            path="articles/new/preview"
            element={
              <Suspense fallback={<AdminEditorFallback />}>
                <ArticlePreview />
              </Suspense>
            }
          />
          <Route
            path="articles/:articleId/edit"
            element={
              <Suspense fallback={<AdminEditorFallback />}>
                <ArticleEditor />
              </Suspense>
            }
          />
          <Route
            path="articles/:articleId/preview"
            element={
              <Suspense fallback={<AdminEditorFallback />}>
                <ArticlePreview />
              </Suspense>
            }
          />
          <Route path="categories" element={<Categories />} />
          <Route path="tags" element={<Tags />} />
          <Route
            path="*"
            element={
              <AdminPlaceholder
                title="Page not found"
                description="This admin page has not been created."
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
