import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import CategoryBadge from "./CategoryBadge";
import ArticleMeta from "./ArticleMeta";
import { isSafeContentUrl } from "../../utils/isSafeContentUrl.js";

const MotionArticle = motion.article;

function ArticleCard({ article, reveal = false }) {
  const reduceMotion = useReducedMotion();
  const coverImageUrl = isSafeContentUrl(article.coverImage?.url)
    ? article.coverImage.url
    : "";

  const card = (
    <MotionArticle
      whileHover={reduceMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="h-full"
    >
      <Link
        to={`/articles/${article.slug}`}
        className="group flex h-full flex-col rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-[#EEEAE2]">
          {coverImageUrl && (
            <img
              src={coverImageUrl}
              alt={article.coverImage.alt || article.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
            />
          )}
        </div>

        <div className="flex flex-1 flex-col pt-5">
          <CategoryBadge category={article.category?.name ?? "Uncategorized"} />
          <h3 className="mt-4 font-serif text-2xl font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
            {article.title}
          </h3>
          <p className="mt-3 line-clamp-3 text-sm leading-7 text-muted">
            {article.excerpt}
          </p>
          <div className="mt-5">
            <ArticleMeta article={article} />
          </div>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent">
            Read article <ArrowRight size={15} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </MotionArticle>
  );

  return reveal ? (
    <div data-scroll-reveal className="h-full">
      {card}
    </div>
  ) : (
    card
  );
}

export default ArticleCard;
