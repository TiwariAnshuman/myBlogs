
function CategoryBadge({ category, className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-[#F1DED5] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent ${className}`}
    >
      {category}
    </span>
  );
}

export default CategoryBadge;
