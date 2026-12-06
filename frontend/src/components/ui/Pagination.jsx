function Pagination({ page, totalPages, onPageChange, ariaLabel }) {
  if (totalPages <= 1) {
    return null;
  }

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label={ariaLabel}
      className="mt-14 flex flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="rounded-full border border-border px-4 py-2 text-sm text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border"
      >
        Previous
      </button>

      {pageNumbers.map((pageNumber) => (
        <button
          key={pageNumber}
          type="button"
          onClick={() => onPageChange(pageNumber)}
          aria-label={`Go to page ${pageNumber}`}
          aria-current={pageNumber === page ? "page" : undefined}
          className={`h-10 w-10 rounded-full border text-sm font-semibold transition ${
            pageNumber === page
              ? "border-accent bg-accent text-white"
              : "border-border text-ink hover:border-ink"
          }`}
        >
          {pageNumber}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className="rounded-full border border-border px-4 py-2 text-sm text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border"
      >
        Next
      </button>
    </nav>
  );
}

export default Pagination;
