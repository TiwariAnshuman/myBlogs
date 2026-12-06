
import {
  estimateReadTime,
  formatPublishedDate,
} from "../../utils/articleFormatting";

function ArticleMeta({ article, author = "Anshuman Tiwari" }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
      <span>{author}</span>

      <span>·</span>

      <span>{formatPublishedDate(article.publishedAt)}</span>

      <span>·</span>

      <span>{estimateReadTime(article.content)} min read</span>
    </div>
  );
}

export default ArticleMeta;
