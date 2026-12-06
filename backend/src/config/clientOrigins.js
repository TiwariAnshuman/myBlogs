export function getClientOrigins() {
  const configuredOrigins = process.env.CLIENT_ORIGIN || "http://localhost:5173";
  const origins = configuredOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    throw new Error("CLIENT_ORIGIN must contain at least one allowed frontend origin.");
  }

  return origins.map((configuredOrigin) => {
    let parsedOrigin;

    try {
      parsedOrigin = new URL(configuredOrigin);
    } catch {
      throw new Error("CLIENT_ORIGIN must contain valid origins.");
    }

    if (
      !["http:", "https:"].includes(parsedOrigin.protocol) ||
      !["", "/"].includes(parsedOrigin.pathname) ||
      parsedOrigin.search ||
      parsedOrigin.hash ||
      parsedOrigin.username ||
      parsedOrigin.password
    ) {
      throw new Error("CLIENT_ORIGIN must contain exact HTTP or HTTPS origins only.");
    }

    return parsedOrigin.origin;
  });
}
