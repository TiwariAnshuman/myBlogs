
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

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
          className="inline-flex items-center gap-2 text-sm font-semibold text-accent transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          {linkText}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}

    </div>
  );
}

export default SectionHeading;
