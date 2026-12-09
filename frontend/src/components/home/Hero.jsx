import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import gsap from "gsap";

import Button from "../ui/Button";

function Hero() {
  const heroRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion || !heroRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      gsap.from("[data-hero-reveal]", {
        opacity: 0.6,
        y: 12,
        duration: 0.5,
        stagger: 0.1,
        ease: "power2.out",
      });
    }, heroRef);

    return () => context.revert();
  }, [reduceMotion]);

  return (
    <section
      ref={heroRef}
      className="mx-auto max-w-7xl px-6 pb-16 pt-16 md:px-10 md:pb-20 md:pt-20"
    >
      <div className="max-w-4xl">
        <p
          data-hero-reveal
          className="mb-5 text-xs font-semibold uppercase tracking-[0.24em] text-accent"
        >
          Personal Blog
        </p>

        <h1
          data-hero-reveal
          className="max-w-4xl font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl md:text-6xl"
        >
          Ideas, technology &amp; things I&apos;m learning.
        </h1>

        <div
          data-hero-reveal
          className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="max-w-xl text-base leading-7 text-muted md:text-lg md:leading-8">
            A space to explore technology, share what I learn, and document
            interesting ideas.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <motion.div
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            >
              <Button to="/articles" className="gap-2">
                Explore Articles
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </motion.div>
            <motion.div
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            >
              <Link
                to="/about"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-border px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                About Me
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
