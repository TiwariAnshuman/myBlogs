import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import ReaderProtectedRoute from "./components/auth/ReaderProtectedRoute";
import AdminLayout from "./components/admin/AdminLayout";
import Login from "./pages/admin/Login";
import Dashboard from "./pages/admin/Dashboard";
import AdminArticlesPage from "./pages/admin/Articles.jsx";
import AdminPlaceholder from "./pages/admin/AdminPlaceholder";
import Categories from "./pages/admin/Categories.jsx";
import Tags from "./pages/admin/Tags.jsx";
import { SiteSettingsProvider } from "./context/SiteSettingsContext.jsx";

const HomePage = lazy(() => import("./pages/HomePage.jsx"));
const ArticlesPage = lazy(() => import("./pages/ArticlesPage.jsx"));
const ArticleDetail = lazy(() => import("./pages/ArticleDetail.jsx"));
const CategoryPage = lazy(() => import("./pages/CategoryPage.jsx"));
const SearchPage = lazy(() => import("./pages/SearchPage.jsx"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage.jsx"));
const AboutPage = lazy(() => import("./pages/AboutPage.jsx"));
const ArticleEditor = lazy(() => import("./pages/admin/ArticleEditor.jsx"));
const ArticlePreview = lazy(() => import("./pages/admin/ArticlePreview.jsx"));
const AdminImages = lazy(() => import("./pages/admin/Images.jsx"));
const AdminComments = lazy(() => import("./pages/admin/AdminComments.jsx"));
const RegisterPage = lazy(() => import("./pages/auth/Register.jsx"));
const ReaderLoginPage = lazy(() => import("./pages/auth/Login.jsx"));
const ProfilePage = lazy(() => import("./pages/Profile.jsx"));

function PageFallback({ message = "Loading page..." }) {
  return (
    <main className="mx-auto max-w-7xl px-6 py-20 md:px-10">
      <p role="status" className="text-sm text-muted">
        {message}
      </p>
    </main>
  );
}

function LazyPage({ Page }) {
  return (
    <Suspense fallback={<PageFallback />}>
      <Page />
    </Suspense>
  );
}

function AdminEditorFallback() {
  return (
    <div
      role="status"
      className="animate-pulse border border-border bg-surface p-8 text-sm text-muted"
    >
      Opening the writing desk…
    </div>
  );
}

function PublicLayout() {
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      {pathname !== "/about" && <Footer />}
    </div>
  );
}

function App() {
  return (
    <SiteSettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LazyPage Page={HomePage} />} />
            <Route
              path="/articles"
              element={<LazyPage Page={ArticlesPage} />}
            />
            <Route
              path="/articles/:slug"
              element={<LazyPage Page={ArticleDetail} />}
            />
            <Route
              path="/category/:category"
              element={<LazyPage Page={CategoryPage} />}
            />
            <Route path="/search" element={<LazyPage Page={SearchPage} />} />
            <Route path="/about" element={<LazyPage Page={AboutPage} />} />
            <Route path="/404" element={<LazyPage Page={NotFoundPage} />} />
            <Route path="*" element={<LazyPage Page={NotFoundPage} />} />
          </Route>
          <Route path="/register" element={<LazyPage Page={RegisterPage} />} />
          <Route path="/login" element={<LazyPage Page={ReaderLoginPage} />} />
          <Route
            path="/profile"
            element={
              <ReaderProtectedRoute>
                <LazyPage Page={ProfilePage} />
              </ReaderProtectedRoute>
            }
          />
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
              path="images"
              element={<LazyPage Page={AdminImages} />}
            />
            <Route
              path="comments"
              element={<LazyPage Page={AdminComments} />}
            />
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
    </SiteSettingsProvider>
  );
}

export default App;
