import { motion, useReducedMotion } from "motion/react";

const MotionButton = motion.button;

function Pagination({ page, totalPages, onPageChange, ariaLabel }) {
  const reduceMotion = useReducedMotion();

  if (totalPages <= 1) {
    return null;
  }

  const pageNumbers =
    totalPages <= 7
      ? Array.from({ length: totalPages }, (_, index) => index + 1)
      : [...new Set([1, page - 1, page, page + 1, totalPages])]
          .filter((pageNumber) => pageNumber >= 1 && pageNumber <= totalPages)
          .sort((left, right) => left - right);
  const pageItems = pageNumbers.flatMap((pageNumber, index) => {
    if (index === 0) {
      return [{ type: "page", value: pageNumber }];
    }

    const previousPage = pageNumbers[index - 1];
    return [
      ...(pageNumber - previousPage > 1
        ? [{ type: "ellipsis", value: previousPage }]
        : []),
      { type: "page", value: pageNumber },
    ];
  });

  return (
    <nav
      aria-label={ariaLabel}
      className="mt-12 flex flex-wrap items-center justify-center gap-2"
    >
      <MotionButton
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        whileHover={reduceMotion ? undefined : { y: -1 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.15 }}
        className="rounded-full border border-border px-4 py-2 text-sm text-ink transition hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border"
      >
        Previous
      </MotionButton>

      {pageItems.map((item) =>
        item.type === "ellipsis" ? (
          <span
            key={`ellipsis-${item.value}`}
            aria-hidden="true"
            className="px-1 text-sm text-muted"
          >
            …
          </span>
        ) : (
          <MotionButton
            key={item.value}
            type="button"
            onClick={() => onPageChange(item.value)}
            aria-label={`Go to page ${item.value}`}
            aria-current={item.value === page ? "page" : undefined}
            whileHover={reduceMotion ? undefined : { y: -1 }}
            whileTap={reduceMotion ? undefined : { scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className={`h-10 w-10 rounded-full border text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              item.value === page
                ? "border-accent bg-accent text-buttonText"
                : "border-border text-ink hover:border-ink"
            }`}
          >
            {item.value}
          </MotionButton>
        )
      )}

      <MotionButton
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        whileHover={reduceMotion ? undefined : { y: -1 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.15 }}
        className="rounded-full border border-border px-4 py-2 text-sm text-ink transition hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border"
      >
        Next
      </MotionButton>
    </nav>
  );
}

export default Pagination;
