import { Link } from "react-router-dom";
import { isSafeContentUrl } from "../../utils/isSafeContentUrl.js";

function isInternalUrl(value) {
  return (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//")
  );
}

function renderText(node, key) {
  const marks = Array.isArray(node.marks)
    ? node.marks.filter((mark) => mark && typeof mark === "object")
    : [];

  return marks.reduceRight((child, mark, index) => {
    const href = mark.attrs?.href;

    switch (mark.type) {
      case "bold":
        return <strong key={`${key}-mark-${index}`}>{child}</strong>;
      case "italic":
        return <em key={`${key}-mark-${index}`}>{child}</em>;
      case "strike":
        return <s key={`${key}-mark-${index}`}>{child}</s>;
      case "underline":
        return <u key={`${key}-mark-${index}`}>{child}</u>;
      case "code":
        return (
          <code
            key={`${key}-mark-${index}`}
            className="rounded bg-[#EEEAE2] px-1.5 py-0.5 text-sm"
          >
            {child}
          </code>
        );
      case "link":
        if (!isSafeContentUrl(href)) {
          return child;
        }

        return isInternalUrl(href) ? (
          <Link
            key={`${key}-mark-${index}`}
            to={href}
            className="text-accent underline underline-offset-4"
          >
            {child}
          </Link>
        ) : (
          <a
            key={`${key}-mark-${index}`}
            href={href}
            rel="noreferrer"
            className="text-accent underline underline-offset-4"
          >
            {child}
          </a>
        );
      default:
        return child;
    }
  }, node.text);
}

function renderNode(node, key) {
  if (!node || typeof node !== "object") {
    return null;
  }

  if (node.type === "text") {
    return <span key={key}>{renderText(node, key)}</span>;
  }

  const children = (Array.isArray(node.content) ? node.content : []).map((child, index) =>
    renderNode(child, `${key}-${index}`)
  );
  const textAlign = ["left", "center", "right", "justify"].includes(
    node.attrs?.textAlign
  )
    ? node.attrs.textAlign
    : undefined;

  switch (node.type) {
    case "doc":
      return <div key={key}>{children}</div>;
    case "paragraph":
      return (
        <p
          key={key}
          style={{ textAlign }}
          className="text-muted text-base md:text-lg leading-9"
        >
          {children}
        </p>
      );
    case "heading": {
      const level = Math.min(Math.max(Number(node.attrs?.level) || 2, 1), 6);
      const Heading = `h${level}`;
      const headingClass =
        level <= 2
          ? "font-serif text-3xl md:text-4xl font-semibold text-ink"
          : "font-serif text-2xl md:text-3xl font-semibold text-ink";

      return (
        <Heading
          key={key}
          style={{ textAlign }}
          className={headingClass}
        >
          {children}
        </Heading>
      );
    }
    case "bulletList":
      return (
        <ul key={key} className="list-disc space-y-2 pl-7 text-muted leading-8">
          {children}
        </ul>
      );
    case "orderedList":
      return (
        <ol key={key} className="list-decimal space-y-2 pl-7 text-muted leading-8">
          {children}
        </ol>
      );
    case "listItem":
      return <li key={key}>{children}</li>;
    case "blockquote":
      return (
        <blockquote
          key={key}
          className="border-l-2 border-accent pl-6 font-serif text-xl italic text-muted"
        >
          {children}
        </blockquote>
      );
    case "codeBlock":
      return (
        <pre
          key={key}
          className="overflow-x-auto rounded-sm bg-[#EEEAE2] p-5 text-sm leading-7 text-ink"
        >
          <code>{children}</code>
        </pre>
      );
    case "horizontalRule":
      return <hr key={key} className="border-border" />;
    case "hardBreak":
      return <br key={key} />;
    case "image":
      return isSafeContentUrl(node.attrs?.src) ? (
        <img
          key={key}
          src={node.attrs.src}
          alt={node.attrs.alt ?? ""}
          className="h-auto max-w-full rounded-sm"
        />
      ) : null;
    default:
      return <div key={key}>{children}</div>;
  }
}

function ArticleContent({ content }) {
  if (!content?.content?.length) {
    return (
      <p className="text-muted text-base md:text-lg leading-9">
        This article has no readable content yet.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {content.content.map((node, index) => renderNode(node, `node-${index}`))}
    </div>
  );
}

export default ArticleContent;
