import CommentItem from "./CommentItem.jsx";

function CommentList({ comments, articleId, onUpdated, onDeleted }) {
  if (!comments || comments.length === 0) {
    return (
      <p className="py-6 text-sm text-muted">
        No comments yet. Be the first to share your thoughts.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          articleId={articleId}
          onUpdated={onUpdated}
          onDeleted={onDeleted}
        />
      ))}
    </ul>
  );
}

export default CommentList;
