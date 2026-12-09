
import {
  estimateReadTime,
  formatPublishedDate,
} from "../../utils/articleFormatting";

function ArticleMeta({ article, author }) {
  const publishedAt = article.publishedAt
    ? new Date(article.publishedAt)
    : null;
  const dateTime =
    publishedAt && !Number.isNaN(publishedAt.getTime())
      ? publishedAt.toISOString()
      : undefined;

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
      {author && (
        <>
          <span>{author}</span>
          <span aria-hidden="true">·</span>
        </>
      )}
      <time dateTime={dateTime}>{formatPublishedDate(article.publishedAt)}</time>
      <span aria-hidden="true">·</span>
      <span>{estimateReadTime(article.content)} min read</span>
    </div>
  );
}

export default ArticleMeta;
