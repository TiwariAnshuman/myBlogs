import { Router } from "express";

import {
  createArticle,
  deleteArticle,
  getPublishedArticleById,
  getPublishedArticleBySlug,
  getPublishedArticles,
  updateArticle,
} from "../controllers/articleController.js";
import developmentOnlyGuard from "../middleware/developmentOnlyGuard.js";

const router = Router();

router.get("/", getPublishedArticles);
router.get("/slug/:slug", getPublishedArticleBySlug);
router.get("/:id", getPublishedArticleById);

router.post("/", developmentOnlyGuard, createArticle);
router.patch("/:id", developmentOnlyGuard, updateArticle);
router.delete("/:id", developmentOnlyGuard, deleteArticle);

export default router;
