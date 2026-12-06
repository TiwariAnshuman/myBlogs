
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function AboutPreview() {
  return (
    <section className="max-w-7xl mx-auto px-6 md:px-10 py-24">

      <div className="max-w-3xl">

        <p className="text-xs uppercase tracking-[0.25em] text-accent mb-7">
          Behind the Words
        </p>

        <h2 className="font-serif text-4xl md:text-6xl leading-tight">
          Curious by nature.
          <span className="italic text-accent"> Always learning.</span>
        </h2>

        <p className="mt-8 text-muted text-lg leading-8 max-w-2xl">
          I'm someone who enjoys understanding how things work,
          experimenting with technology and turning random
          ideas into something meaningful.
        </p>

        <Link
          to="/about"
          className="inline-flex items-center gap-2 mt-8 text-sm font-semibold text-accent hover:text-ink transition"
        >
          More about me <ArrowUpRight size={17} />
        </Link>

      </div>

    </section>
  );
}

export default AboutPreview;
