
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function ClosingCTA() {
  return (
    <section className="bg-ink text-white py-20">

      <div className="max-w-7xl mx-auto px-6 md:px-10">

        <p className="text-xs uppercase tracking-[0.25em] text-[#D6A18C] mb-7">
          Stay Curious
        </p>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">

          <h2 className="font-serif text-4xl md:text-6xl max-w-2xl leading-tight">
            There's always something new to explore.
          </h2>

          <Link
            to="/articles"
            className="inline-flex items-center gap-3 border border-white/30 rounded-full px-6 py-3 text-sm hover:bg-white hover:text-ink transition w-fit"
          >
            Read the Journal <ArrowUpRight size={17} />
          </Link>

        </div>

      </div>

    </section>
  );
}

export default ClosingCTA;
