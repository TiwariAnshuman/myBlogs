export function isSafeContentUrl(value) {
  if (typeof value !== "string" || /\s/.test(value)) {
    return false;
  }

  const url = value.trim();

  if (url.startsWith("/") && !url.startsWith("//") && !url.startsWith("/\\")) {
    return true;
  }

  try {
    const parsedUrl = new URL(url);
    return (
      (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") &&
      Boolean(parsedUrl.hostname)
    );
  } catch {
    return false;
  }
}
