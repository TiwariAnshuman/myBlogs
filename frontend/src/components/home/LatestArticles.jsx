
import ArticleCard from "../ui/ArticleCard";
import SectionHeading from "../ui/SectionHeading";

function LatestArticles({ articles = [] }) {
  return (
    <section className="max-w-7xl mx-auto px-6 md:px-10 py-20 border-t border-border">

      <SectionHeading
        title="Latest Stories"
        description="Fresh thoughts, ideas and perspectives."
        linkText="View all articles"
        linkTo="/articles"
      />

      {articles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
          {articles.map((article) => (
            <ArticleCard
              key={article.slug}
              article={article}
            />
          ))}
        </div>
      ) : (
        <p className="text-muted py-10">No articles published yet.</p>
      )}

    </section>
  );
}

export default LatestArticles;
