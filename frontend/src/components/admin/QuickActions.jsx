import { ArrowUpRight, FileText, FolderOpen, PenLine } from "lucide-react";
import { Link } from "react-router-dom";

const actions = [
  {
    title: "Write an article",
    description: "Start a new story or save a first draft.",
    to: "/admin/articles/new",
    icon: PenLine,
  },
  {
    title: "Manage articles",
    description: "Review drafts and published writing.",
    to: "/admin/articles",
    icon: FileText,
  },
  {
    title: "Manage categories",
    description: "Keep the journal thoughtfully organized.",
    to: "/admin/categories",
    icon: FolderOpen,
  },
];

function QuickActions() {
  return (
    <section>
      <div className="mb-4">
        <p className="text-[10px] uppercase tracking-[0.2em] text-accent">
          A few next steps
        </p>
        <h2 className="mt-2 font-serif text-2xl text-ink">Quick actions</h2>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {actions.map(({ title, description, to, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group flex min-h-36 items-start gap-4 border border-border bg-white p-5 transition-colors hover:border-accent sm:p-6"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center bg-paper text-accent transition-colors group-hover:bg-[#F7F1ED]">
              <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2 font-medium text-ink">
                {title}
                <ArrowUpRight
                  size={14}
                  className="text-muted transition-colors group-hover:text-accent"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-2 block text-sm leading-6 text-muted">
                {description}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default QuickActions;
