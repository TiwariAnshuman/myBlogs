import { Router } from "express";

import {
  createArticle,
  deleteArticle,
  getPublishedArticleById,
  getPublishedArticleBySlug,
  getPublishedArticles,
  updateArticle,
} from "../controllers/articleController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import csrfMiddleware from "../middleware/csrfMiddleware.js";

const router = Router();

router.get("/", getPublishedArticles);
router.get("/slug/:slug", getPublishedArticleBySlug);
router.get("/:id", getPublishedArticleById);

router.post("/", authMiddleware, csrfMiddleware, createArticle);
router.patch("/:id", authMiddleware, csrfMiddleware, updateArticle);
router.delete("/:id", authMiddleware, csrfMiddleware, deleteArticle);

export default router;
