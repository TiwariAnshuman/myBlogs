import { getClientOrigins } from "./clientOrigins.js";

function parseJwtLifetime(value) {
  const match = /^([1-9]\d*)(s|m|h|d)$/.exec(value);

  if (!match) {
    throw new Error(
      "JWT_EXPIRES_IN must be a positive number followed by s, m, h, or d."
    );
  }

  const amount = Number(match[1]);
  const secondsPerUnit = { s: 1, m: 60, h: 3600, d: 86400 };
  const maxAge = amount * secondsPerUnit[match[2]] * 1000;

  if (!Number.isSafeInteger(amount) || !Number.isSafeInteger(maxAge)) {
    throw new Error("JWT_EXPIRES_IN is outside the supported range.");
  }

  return {
    expiresIn: value,
    maxAge,
  };
}

export function getJwtConfig() {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || "1d";
  const cookieName = process.env.COOKIE_NAME || "admin_token";

  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("JWT_SECRET must contain at least 32 bytes.");
  }

  if (!/^[A-Za-z0-9_-]+$/.test(cookieName)) {
    throw new Error("COOKIE_NAME contains unsupported characters.");
  }

  return {
    secret,
    cookieName,
    ...parseJwtLifetime(expiresIn),
  };
}

export function getAuthCookieOptions() {
  const production = process.env.NODE_ENV === "production";
  const crossSite = process.env.COOKIE_CROSS_SITE === "true";

  if (
    process.env.COOKIE_CROSS_SITE &&
    !["true", "false"].includes(process.env.COOKIE_CROSS_SITE)
  ) {
    throw new Error("COOKIE_CROSS_SITE must be true or false when configured.");
  }

  if (crossSite) {
    const apiOrigin = process.env.API_ORIGIN;
    const clientOrigins = getClientOrigins();
    let apiUrl;

    try {
      apiUrl = apiOrigin ? new URL(apiOrigin) : null;
    } catch {
      throw new Error("API_ORIGIN must be a valid HTTPS origin.");
    }

    if (
      !production ||
      !apiUrl ||
      apiUrl.protocol !== "https:" ||
      apiUrl.origin !== apiOrigin ||
      clientOrigins.some((origin) => new URL(origin).protocol !== "https:")
    ) {
      throw new Error(
        "Cross-site cookies require production mode and HTTPS API_ORIGIN and CLIENT_ORIGIN values."
      );
    }
  }

  return {
    httpOnly: true,
    secure: production,
    sameSite: crossSite ? "none" : "lax",
    path: "/",
  };
}

export function getReaderJwtConfig() {
  const secret = process.env.READER_JWT_SECRET;
  const expiresIn = process.env.READER_JWT_EXPIRES_IN || "7d";
  const cookieName = process.env.READER_COOKIE_NAME || "reader_token";

  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("READER_JWT_SECRET must contain at least 32 bytes.");
  }

  if (!/^[A-Za-z0-9_-]+$/.test(cookieName)) {
    throw new Error("READER_COOKIE_NAME contains unsupported characters.");
  }

  const parsed = parseJwtLifetime(expiresIn);

  return {
    secret,
    cookieName,
    ...parsed,
  };
}

export function validateAuthConfig() {
  getJwtConfig();
  getReaderJwtConfig();
  getAuthCookieOptions();
}
