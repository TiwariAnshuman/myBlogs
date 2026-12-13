import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import ApiStatus from "../ui/ApiStatus";
import { getApiErrorMessage, getCategories } from "../../api";
import useScrollReveal from "../../hooks/useScrollReveal";

const MotionLink = motion.create(Link);

function CategorySection() {
  const [retryCount, setRetryCount] = useState(0);
  const [categoryState, setCategoryState] = useState({
    loading: true,
    categories: [],
    error: null,
  });
  const sectionRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const revealKey = categoryState.categories
    .map((category) => category._id)
    .join(":");

  useScrollReveal(sectionRef, revealKey);

  useEffect(() => {
    let active = true;

    getCategories()
      .then((categories) => {
        if (active) {
          setCategoryState({
            loading: false,
            categories: categories.filter((category) => category.isActive),
            error: null,
          });
        }
      })
      .catch((error) => {
        if (active) {
          setCategoryState({
            loading: false,
            categories: [],
            error: getApiErrorMessage(error, "Could not load categories."),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  function retryCategories() {
    setCategoryState({ loading: true, categories: [], error: null });
    setRetryCount((count) => count + 1);
  }

  return (
    <section
      ref={sectionRef}
      className="border-t border-border bg-surfaceAlt"
      aria-labelledby="category-heading"
    >
      <div className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-14">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Browse
            </p>
            <h2
              id="category-heading"
              className="mt-2 font-serif text-2xl font-semibold text-ink sm:text-3xl"
            >
              By category
            </h2>
          </div>
          <p className="text-sm text-muted">Explore articles by topic.</p>
        </div>

        <ApiStatus
          loading={categoryState.loading}
          error={categoryState.error}
          onRetry={retryCategories}
          loadingMessage="Loading categories..."
        />

        {!categoryState.loading && !categoryState.error && (
          categoryState.categories.length ? (
            <div
              data-scroll-reveal
              className="flex flex-wrap gap-3"
            >
              {categoryState.categories.map((category) => (
                <MotionLink
                  key={category._id}
                  to={`/category/${category.slug}`}
                  whileHover={reduceMotion ? undefined : { y: -2 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {category.name}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </MotionLink>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">No active categories yet.</p>
          )
        )}
      </div>
    </section>
  );
}

export default CategorySection;
