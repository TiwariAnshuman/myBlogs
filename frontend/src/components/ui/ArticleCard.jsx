
import { Link } from "react-router-dom";
import CategoryBadge from "./CategoryBadge";
import ArticleMeta from "./ArticleMeta";
import { isSafeContentUrl } from "../../utils/isSafeContentUrl.js";

function ArticleCard({ article }) {
  const {
    title,
    excerpt,
    category,
    slug,
    coverImage,
  } = article;
  const coverImageUrl = isSafeContentUrl(coverImage?.url)
    ? coverImage.url
    : "";

  return (
    <article className="group">

      <Link
        to={`/articles/${slug}`}
        className="block overflow-hidden rounded-sm bg-[#E8E2D8] aspect-[16/10]"
      >
        {coverImageUrl ? (
          <img
            src={coverImageUrl}
            alt={coverImage.alt || title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#E9DED0] to-[#D6C5B3]">
            <span className="font-serif text-5xl text-[#A65B42]/50">
              A.
            </span>
          </div>
        )}
      </Link>

      <div className="pt-5">

        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={category?.name ?? "Uncategorized"} />
        </div>

        <Link to={`/articles/${slug}`}>
          <h3 className="font-serif text-2xl font-semibold leading-snug mt-4 text-ink group-hover:text-accent transition-colors">
            {title}
          </h3>
        </Link>

        <p className="text-muted text-sm leading-7 mt-3">
          {excerpt}
        </p>

        <div className="mt-5">
          <ArticleMeta article={article} />
        </div>

      </div>
    </article>
  );
}

export default ArticleCard;
