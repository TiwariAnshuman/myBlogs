import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import { getJwtConfig } from "../config/auth.js";
import Admin from "../models/Admin.js";

function unauthorized(res) {
  return res.status(401).json({
    success: false,
    message: "Unauthorized",
  });
}

async function authMiddleware(req, res, next) {
  const { cookieName, secret } = getJwtConfig();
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

  const admin = await Admin.findById(payload.sub)
    .select("_id email lastLoginAt")
    .lean();

  if (!admin) {
    return unauthorized(res);
  }

  req.admin = admin;
  return next();
}

export default authMiddleware;
