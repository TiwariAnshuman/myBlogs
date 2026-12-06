
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import CategoryBadge from "../ui/CategoryBadge";
import ArticleMeta from "../ui/ArticleMeta";
import { isSafeContentUrl } from "../../utils/isSafeContentUrl.js";

function FeaturedArticle({ article }) {
  if (!article) return null;

  return (
    <section className="max-w-7xl mx-auto px-6 md:px-10 py-16 border-t border-border">

      <div className="flex items-center gap-3 mb-10">
        <span className="w-8 h-px bg-accent" />
        <p className="text-xs uppercase tracking-[0.25em] text-accent">
          Featured Story
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">

        <Link
          to={`/articles/${article.slug}`}
          className="aspect-[4/3] overflow-hidden bg-[#E8E2D8] block"
        >
          {isSafeContentUrl(article.coverImage?.url) ? (
            <img
              src={article.coverImage.url}
              alt={article.coverImage.alt || article.title}
              className="w-full h-full object-cover hover:scale-105 transition duration-700"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#E9DED0] to-[#D6C5B3]">
              <span className="font-serif text-8xl text-accent/40">A.</span>
            </div>
          )}
        </Link>

        <div>

          <CategoryBadge category={article.category?.name ?? "Uncategorized"} />

          <Link to={`/articles/${article.slug}`}>
            <h2 className="font-serif text-4xl md:text-5xl leading-tight font-semibold mt-7 hover:text-accent transition">
              {article.title}
            </h2>
          </Link>

          <p className="mt-6 text-muted leading-8">
            {article.excerpt}
          </p>

          <div className="mt-7">
            <ArticleMeta article={article} />
          </div>

          <Link
            to={`/articles/${article.slug}`}
            className="inline-flex items-center gap-2 mt-9 text-sm font-semibold text-accent hover:text-ink transition"
          >
            Read the story <ArrowUpRight size={17} />
          </Link>

        </div>

      </div>

    </section>
  );
}

export default FeaturedArticle;
