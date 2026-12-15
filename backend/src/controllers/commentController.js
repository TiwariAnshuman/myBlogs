import mongoose from "mongoose";
import { z } from "zod";

import Article from "../models/Article.js";
import Comment from "../models/Comment.js";
import { sendValidationError } from "../utils/validation.js";

const createSchema = z
  .object({
    content: z.string().trim().min(1).max(2000),
  })
  .strict();

const updateSchema = z
  .object({
    content: z.string().trim().min(1).max(2000),
  })
  .strict();

function invalidArticleId(res) {
  return res.status(400).json({ success: false, message: "Invalid article ID." });
}

function invalidCommentId(res) {
  return res.status(400).json({ success: false, message: "Invalid comment ID." });
}

async function loadPublishedArticle(articleId) {
  if (!mongoose.isObjectIdOrHexString(articleId)) return null;
  const article = await Article.findById(articleId).select("_id status").lean();
  if (!article || article.status !== "published") return null;
  return article;
}

function serializeComment(comment) {
  return {
    id: comment._id.toString(),
    content: comment.content,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    user: comment.user
      ? {
          id: comment.user._id?.toString?.() ?? comment.user.toString(),
          name: comment.user.name,
          avatar: comment.user.avatar ?? null,
        }
      : null,
  };
}

export async function getComments(req, res) {
  const article = await loadPublishedArticle(req.params.id);
  if (!article) return invalidArticleId(res);

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const [comments, total] = await Promise.all([
    Comment.find({ article: article._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("user", "name avatar")
      .lean(),
    Comment.countDocuments({ article: article._id }),
  ]);

  return res.status(200).json({
    success: true,
    comments: comments.map(serializeComment),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
}

export async function createComment(req, res) {
  const article = await loadPublishedArticle(req.params.id);
  if (!article) return invalidArticleId(res);

  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const comment = await Comment.create({
    user: req.user._id,
    article: article._id,
    content: parsed.data.content,
  });

  const populated = await Comment.findById(comment._id)
    .populate("user", "name avatar")
    .lean();

  return res.status(201).json({
    success: true,
    comment: serializeComment(populated),
  });
}

export async function updateComment(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return invalidCommentId(res);

  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    return res.status(404).json({ success: false, message: "Comment not found." });
  }

  if (comment.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }

  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  comment.content = parsed.data.content;
  await comment.save();

  const populated = await Comment.findById(comment._id)
    .populate("user", "name avatar")
    .lean();

  return res.status(200).json({
    success: true,
    comment: serializeComment(populated),
  });
}

export async function getAdminComments(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = {};

  if (req.query.article && mongoose.isObjectIdOrHexString(req.query.article)) {
    filter.article = req.query.article;
  }

  if (req.query.q && typeof req.query.q === "string" && req.query.q.trim()) {
    filter.content = { $regex: req.query.q.trim(), $options: "i" };
  }

  const [comments, total] = await Promise.all([
    Comment.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("user", "name")
      .populate("article", "title slug")
      .lean(),
    Comment.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    comments: comments.map((comment) => ({
      id: comment._id.toString(),
      content: comment.content,
      createdAt: comment.createdAt,
      user: comment.user
        ? { id: comment.user._id.toString(), name: comment.user.name }
        : null,
      article: comment.article
        ? { id: comment.article._id.toString(), title: comment.article.title, slug: comment.article.slug }
        : null,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
}

export async function deleteComment(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return invalidCommentId(res);
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    return res.status(404).json({ success: false, message: "Comment not found." });
  }

  const isOwner = req.user && comment.user.toString() === req.user._id.toString();
  const isAdmin = Boolean(req.admin);

  if (!isOwner && !isAdmin) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }

  await Comment.deleteOne({ _id: comment._id });

  return res.status(200).json({ success: true, message: "Comment deleted." });
}
