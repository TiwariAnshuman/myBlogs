import { useRef } from "react";
import ArticleCard from "../ui/ArticleCard";
import SectionHeading from "../ui/SectionHeading";
import useScrollReveal from "../../hooks/useScrollReveal";

function LatestArticles({ articles = [] }) {
  const sectionRef = useRef(null);
  const revealKey = articles.map((article) => article._id).join(":");
  useScrollReveal(sectionRef, revealKey);

  if (articles.length === 0) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      className="mx-auto max-w-7xl px-6 py-14 md:px-10 md:py-16"
    >
      <SectionHeading
        title="Latest articles"
        description="More notes and ideas from the journal."
        linkText="View all articles"
        linkTo="/articles"
      />

      <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <ArticleCard key={article._id} article={article} reveal />
        ))}
      </div>
    </section>
  );
}

export default LatestArticles;
