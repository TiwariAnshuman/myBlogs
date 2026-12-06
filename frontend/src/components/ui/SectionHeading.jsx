
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function SectionHeading({ title, description, linkText, linkTo }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">

      <div>
        <h2 className="font-serif text-3xl md:text-4xl font-semibold text-ink">
          {title}
        </h2>

        {description && (
          <p className="text-muted mt-2 text-sm">
            {description}
          </p>
        )}
      </div>

      {linkText && linkTo && (
        <Link
          to={linkTo}
          className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-ink transition"
        >
          {linkText}
          <ArrowUpRight size={16} />
        </Link>
      )}

    </div>
  );
}

export default SectionHeading;
