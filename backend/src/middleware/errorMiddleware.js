export function notFoundMiddleware(req, res, next) {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorMiddleware(error, req, res, next) {
  let statusCode = Number(error.statusCode || error.status) || 500;
  let message = error.message || "Internal server error";
  let details;

  if (error.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(error.keyPattern ?? {})[0];
    message =
      duplicateField === "name"
        ? "A record with this name already exists."
        : duplicateField === "slug"
          ? "A record with this slug already exists."
          : "A record with a unique field already exists.";
  } else if (error.name === "ValidationError") {
    statusCode = 400;
    message = "Database validation failed.";
    details = Object.values(error.errors).map((fieldError) => ({
      field: fieldError.path,
      message: fieldError.message,
    }));
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "A supplied value has an invalid format.";
  } else if (error.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large.";
  } else if (error instanceof SyntaxError && error.status === 400) {
    statusCode = 400;
    message = "Request body contains invalid JSON.";
  }

  if (statusCode < 400 || statusCode > 599) {
    statusCode = 500;
  }

  if (statusCode >= 500) {
    console.error("Unhandled API error:", error);

    if (process.env.NODE_ENV === "production") {
      message = "Internal server error";
      details = undefined;
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
}

export default errorMiddleware;
