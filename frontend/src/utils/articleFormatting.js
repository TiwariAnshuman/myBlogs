function getArticleText(node) {
  if (Array.isArray(node)) {
    return node.map(getArticleText).filter(Boolean).join(" ");
  }

  if (!node || typeof node !== "object") {
    return "";
  }

  const text = typeof node.text === "string" ? node.text : "";
  const childText = Array.isArray(node.content)
    ? getArticleText(node.content)
    : "";

  return [text, childText].filter(Boolean).join(" ");
}

export function formatPublishedDate(publishedAt) {
  if (!publishedAt) {
    return "Date unavailable";
  }

  const date = new Date(publishedAt);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function estimateReadTime(content) {
  const words = getArticleText(content).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
