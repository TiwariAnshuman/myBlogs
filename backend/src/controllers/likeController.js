import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import Article from "../models/Article.js";
import Like from "../models/Like.js";
import User from "../models/User.js";
import { getReaderJwtConfig } from "../config/auth.js";

function invalidArticleId(res) {
  return res.status(400).json({
    success: false,
    message: "Invalid article ID.",
  });
}

async function loadPublishedArticle(articleId) {
  if (!mongoose.isObjectIdOrHexString(articleId)) {
    return null;
  }

  const article = await Article.findById(articleId)
    .select("_id status")
    .lean();

  if (!article || article.status !== "published") {
    return null;
  }

  return article;
}

async function resolveReader(req) {
  try {
    const { cookieName, secret } = getReaderJwtConfig();
    const token = req.cookies?.[cookieName];

    if (!token) {
      return null;
    }

    const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });

    if (
      typeof payload !== "object" ||
      typeof payload.sub !== "string" ||
      !mongoose.isObjectIdOrHexString(payload.sub)
    ) {
      return null;
    }

    const user = await User.findById(payload.sub).select("_id").lean();

    return user?._id ?? null;
  } catch {
    return null;
  }
}

export async function likeArticle(req, res) {
  const article = await loadPublishedArticle(req.params.id);

  if (!article) {
    return invalidArticleId(res);
  }

  try {
    await Like.create({
      user: req.user._id,
      article: article._id,
    });
  } catch (error) {
    if (error?.code !== 11000) {
      throw error;
    }
  }

  const count = await Like.countDocuments({ article: article._id });

  return res.status(200).json({
    success: true,
    liked: true,
    likes: count,
  });
}

export async function unlikeArticle(req, res) {
  const article = await loadPublishedArticle(req.params.id);

  if (!article) {
    return invalidArticleId(res);
  }

  await Like.deleteOne({
    user: req.user._id,
    article: article._id,
  });

  const count = await Like.countDocuments({ article: article._id });

  return res.status(200).json({
    success: true,
    liked: false,
    likes: count,
  });
}

export async function getLikes(req, res) {
  const article = await loadPublishedArticle(req.params.id);

  if (!article) {
    return invalidArticleId(res);
  }

  const count = await Like.countDocuments({ article: article._id });

  let liked = false;
  const readerId = await resolveReader(req);

  if (readerId) {
    const existing = await Like.exists({
      user: readerId,
      article: article._id,
    });
    liked = Boolean(existing);
  }

  return res.status(200).json({
    success: true,
    liked,
    likes: count,
  });
}
