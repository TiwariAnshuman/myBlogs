import { Router } from "express";

import {
  createArticle,
  deleteArticle,
  getPublishedArticleById,
  getPublishedArticleBySlug,
  getPublishedArticles,
  updateArticle,
} from "../controllers/articleController.js";
import {
  getLikes,
  likeArticle,
  unlikeArticle,
} from "../controllers/likeController.js";
import {
  createComment,
  getComments,
} from "../controllers/commentController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import readerAuthMiddleware from "../middleware/readerAuthMiddleware.js";
import csrfMiddleware from "../middleware/csrfMiddleware.js";
import rateLimit from "express-rate-limit";

const router = Router();

const commentLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({
      success: false,
      message: "Too many comments. Please try again later.",
    }),
});

router.get("/", getPublishedArticles);
router.get("/slug/:slug", getPublishedArticleBySlug);
router.get("/:id", getPublishedArticleById);
router.get("/:id/likes", getLikes);
router.get("/:id/comments", getComments);

router.post("/", authMiddleware, csrfMiddleware, createArticle);
router.patch("/:id", authMiddleware, csrfMiddleware, updateArticle);
router.delete("/:id", authMiddleware, csrfMiddleware, deleteArticle);

router.put("/:id/like", readerAuthMiddleware, csrfMiddleware, likeArticle);
router.delete("/:id/like", readerAuthMiddleware, csrfMiddleware, unlikeArticle);

router.post(
  "/:id/comments",
  readerAuthMiddleware,
  csrfMiddleware,
  commentLimiter,
  createComment
);

export default router;
