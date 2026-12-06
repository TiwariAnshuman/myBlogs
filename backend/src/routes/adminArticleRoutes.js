import { Router } from "express";

import {
  getAdminArticleById,
  getAdminArticles,
} from "../controllers/articleController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", authMiddleware, getAdminArticles);
router.get("/:id", authMiddleware, getAdminArticleById);

export default router;
