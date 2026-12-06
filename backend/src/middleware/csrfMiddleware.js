import { getClientOrigins } from "../config/clientOrigins.js";

function csrfMiddleware(req, res, next) {
  const origin = req.get("origin");

  if (!origin || !getClientOrigins().includes(origin)) {
    return res.status(403).json({
      success: false,
      message: "Forbidden",
    });
  }

  return next();
}

export default csrfMiddleware;
