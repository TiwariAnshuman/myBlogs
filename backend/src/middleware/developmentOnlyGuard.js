function developmentOnlyGuard(req, res, next) {
  if (process.env.NODE_ENV === "production") {
    return res.status(503).json({
      success: false,
      message:
        "This endpoint is unavailable in production until admin authentication is configured.",
    });
  }

  next();
}

export default developmentOnlyGuard;
