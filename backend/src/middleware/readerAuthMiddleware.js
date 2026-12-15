import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import { getReaderJwtConfig } from "../config/auth.js";
import User from "../models/User.js";

function unauthorized(res) {
  return res.status(401).json({
    success: false,
    message: "Unauthorized",
  });
}

async function readerAuthMiddleware(req, res, next) {
  const { cookieName, secret } = getReaderJwtConfig();
  const token = req.cookies?.[cookieName];

  if (!token) {
    return unauthorized(res);
  }

  let payload;

  try {
    payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
  } catch {
    return unauthorized(res);
  }

  if (
    typeof payload !== "object" ||
    typeof payload.sub !== "string" ||
    !mongoose.isObjectIdOrHexString(payload.sub)
  ) {
    return unauthorized(res);
  }

  const user = await User.findById(payload.sub)
    .select("_id name email avatar createdAt updatedAt")
    .lean();

  if (!user) {
    return unauthorized(res);
  }

  req.user = user;
  return next();
}

export default readerAuthMiddleware;
