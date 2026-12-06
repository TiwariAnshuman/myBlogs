
import { ArrowDownRight } from "lucide-react";
import Button from "../ui/Button";

function Hero() {
  return (
    <section className="max-w-7xl mx-auto px-6 md:px-10 pt-24 pb-28 md:pt-36 md:pb-36">

      <div className="max-w-5xl">

        <p className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-accent mb-8">
          <span className="w-8 h-px bg-accent" />
          A Personal Journal
        </p>

        <h1 className="font-serif text-5xl sm:text-6xl md:text-8xl leading-[1.08] tracking-tight text-ink">
          Thinking out loud.
          <br />
          <span className="italic font-normal text-accent">
            Writing it down.
          </span>
        </h1>

        <div className="mt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-8">

          <p className="max-w-md text-muted text-base md:text-lg leading-8">
            A collection of ideas, experiments, lessons and
            observations about technology, creativity and life.
          </p>

          <Button to="/articles" className="self-start">
            Explore Articles
            <ArrowDownRight size={16} className="ml-2" />
          </Button>

        </div>

      </div>

      <div className="mt-20 border-t border-border pt-5 flex justify-between text-xs uppercase tracking-widest text-muted">
        <span>Ideas & Perspectives</span>
        <span>Est. 2026</span>
      </div>

    </section>
  );
}

export default Hero;

