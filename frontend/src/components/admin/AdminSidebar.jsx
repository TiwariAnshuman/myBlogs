import { useRef, useState } from "react";
import {
  ArrowUpRight,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  MessageSquare,
  LayoutDashboard,
  LogOut,
  PenLine,
  Tags,
  X,
} from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/useAuth.js";
import { getApiErrorMessage } from "../../services/api.js";

const navigationItems = [
  { label: "Overview", to: "/admin/dashboard", icon: LayoutDashboard, end: true },
  { label: "Articles", to: "/admin/articles", icon: FileText, end: true },
  { label: "Write Article", to: "/admin/articles/new", icon: PenLine, end: true },
  { label: "Categories", to: "/admin/categories", icon: FolderOpen, end: true },
  { label: "Tags", to: "/admin/tags", icon: Tags, end: true },
  { label: "Images", to: "/admin/images", icon: ImageIcon, end: true },
  { label: "Comments", to: "/admin/comments", icon: MessageSquare, end: true },
];

function SidebarContent({
  admin,
  isLoggingOut,
  logoutError,
  onLogout,
  onNavigate,
}) {
  const initial = (admin?.email || "A").charAt(0).toUpperCase();

  return (
    <div className="flex h-full flex-col">
      <Link
        to="/admin/dashboard"
        onClick={onNavigate}
        className="font-serif text-2xl font-bold tracking-tight text-ink"
      >
        Anshuman<span className="text-accent">.</span>
      </Link>
      <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-muted">
        Editorial · Admin
      </p>

      <nav aria-label="Admin navigation" className="mt-10 space-y-1">
        {navigationItems.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 border-l-2 px-4 py-3 text-sm transition-colors ${
                isActive
                  ? "border-accent bg-hover font-semibold text-accent"
                  : "border-transparent text-muted hover:bg-paper hover:text-ink"
              }`
            }
          >
            <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-5 border-t border-border pt-4">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center justify-between px-4 py-3 text-sm text-muted transition-colors hover:text-accent"
        >
          View Website
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-auto border-t border-border pt-5">
        {logoutError && (
          <p role="alert" className="mb-4 px-1 text-xs leading-5 text-accent">
            {logoutError}
          </p>
        )}
        <div className="flex min-w-0 items-center gap-3 px-1">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-soft font-serif font-semibold text-accent">
            {initial}
          </span>
          <span className="min-w-0 flex-1 truncate text-xs text-muted">
            {admin?.email}
          </span>
        </div>
        <button
          type="button"
          onClick={onLogout}
          disabled={isLoggingOut}
          className="mt-4 inline-flex w-full items-center gap-3 px-3 py-3 text-sm text-muted transition-colors hover:bg-paper hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut size={17} aria-hidden="true" />
          {isLoggingOut ? "Signing out…" : "Log out"}
        </button>
      </div>
    </div>
  );
}

function AdminSidebar({ isMobileOpen, onMobileClose }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const logoutInProgress = useRef(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    if (logoutInProgress.current) {
      return;
    }

    logoutInProgress.current = true;
    setIsLoggingOut(true);
    setLogoutError("");

    try {
      await logout();
      onMobileClose();
      navigate("/admin/login", { replace: true });
    } catch (error) {
      setLogoutError(
        getApiErrorMessage(error, "Could not log out. Please try again.")
      );
    } finally {
      logoutInProgress.current = false;
      setIsLoggingOut(false);
    }
  }

  const content = (
    <SidebarContent
      admin={admin}
      isLoggingOut={isLoggingOut}
      logoutError={logoutError}
      onLogout={handleLogout}
      onNavigate={onMobileClose}
    />
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-border bg-surface px-6 py-7 lg:flex">
        {content}
      </aside>

      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close admin navigation"
            onClick={onMobileClose}
            className="absolute inset-0 bg-overlay/35"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
            className="relative z-10 h-full w-[min(20rem,88vw)] bg-surface px-6 pb-6 pt-5 shadow-xl"
          >
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                aria-label="Close admin navigation"
                onClick={onMobileClose}
                className="inline-flex h-9 w-9 items-center justify-center text-muted hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="h-[calc(100%-2.75rem)]">{content}</div>
          </aside>
        </div>
      )}
    </>
  );
}

export default AdminSidebar;
