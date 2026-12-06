import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";

import { useAuth } from "../../context/useAuth.js";

const pageTitles = {
  "/admin/dashboard": "Overview",
  "/admin/articles": "Articles",
  "/admin/articles/new": "Write Article",
  "/admin/categories": "Categories",
  "/admin/tags": "Tags",
};

function getPageTitle(pathname) {
  if (pathname.endsWith("/edit")) {
    return "Edit Article";
  }

  return pageTitles[pathname] || "Admin";
}

function AdminHeader({ onMenuClick }) {
  const { admin } = useAuth();
  const { pathname } = useLocation();
  const email = admin?.email || "Admin";
  const initial = email.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-paper">
      <div className="flex min-h-[76px] items-center justify-between gap-4 px-5 sm:px-7 lg:px-10">
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open admin navigation"
            aria-haspopup="dialog"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-border bg-white text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:hidden"
          >
            <Menu size={19} aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <p className="hidden text-[10px] uppercase tracking-[0.2em] text-muted sm:block">
              Personal Blog · Studio
            </p>
            <h1 className="truncate font-serif text-xl text-ink sm:mt-1 sm:text-2xl">
              {getPageTitle(pathname)}
            </h1>
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-3">
          <span className="hidden max-w-56 truncate text-right text-xs text-muted md:block">
            {email}
          </span>
          <span
            aria-label={`Signed in as ${email}`}
            title={email}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAD8CF] font-serif text-base font-semibold text-accent"
          >
            {initial}
          </span>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
