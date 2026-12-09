import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import CategoryBadge from "../ui/CategoryBadge";
import ArticleMeta from "../ui/ArticleMeta";
import { isSafeContentUrl } from "../../utils/isSafeContentUrl.js";
import useScrollReveal from "../../hooks/useScrollReveal";

const MotionLink = motion.create(Link);

function FeaturedArticle({ article }) {
  const sectionRef = useRef(null);
  const reduceMotion = useReducedMotion();
  useScrollReveal(sectionRef, article?._id);

  if (!article) {
    return null;
  }

  const coverImageUrl = isSafeContentUrl(article.coverImage?.url)
    ? article.coverImage.url
    : "";

  return (
    <section
      ref={sectionRef}
      className="border-y border-border bg-[#F8F6F1]"
    >
      <div className="mx-auto max-w-7xl px-6 py-14 md:px-10 md:py-16">
        <p className="mb-8 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          Featured article
        </p>

        <div
          className={`grid items-center gap-8 ${
            coverImageUrl ? "md:grid-cols-[1.05fr_.95fr] md:gap-12" : ""
          }`}
        >
          {coverImageUrl && (
              <div data-scroll-reveal className="aspect-[16/10]">
                <MotionLink
                  to={`/articles/${article.slug}`}
                  whileHover={reduceMotion ? undefined : { scale: 1.01 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.995 }}
                  transition={{ duration: 0.2 }}
                  className="block h-full overflow-hidden bg-[#EEEAE2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  <img
                    src={coverImageUrl}
                    alt={article.coverImage.alt || article.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </MotionLink>
              </div>
          )}

          <div
            data-scroll-reveal
            className={coverImageUrl ? "" : "max-w-3xl"}
          >
            <CategoryBadge
              category={article.category?.name ?? "Uncategorized"}
            />
            <h2 className="mt-5 font-serif text-3xl font-semibold leading-tight text-ink sm:text-4xl md:text-5xl">
              <Link
                to={`/articles/${article.slug}`}
                className="transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                {article.title}
              </Link>
            </h2>
            <p className="mt-4 max-w-xl leading-7 text-muted md:text-lg md:leading-8">
              {article.excerpt}
            </p>
            <div className="mt-5">
              <ArticleMeta article={article} />
            </div>
            <Link
              to={`/articles/${article.slug}`}
              className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Read article <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FeaturedArticle;
