import { Router } from "express";

import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategoryById,
  updateCategory,
} from "../controllers/categoryController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import csrfMiddleware from "../middleware/csrfMiddleware.js";

const router = Router();

router
  .route("/")
  .post(authMiddleware, csrfMiddleware, createCategory)
  .get(getCategories);

router
  .route("/:id")
  .get(getCategoryById)
  .patch(authMiddleware, csrfMiddleware, updateCategory)
  .delete(authMiddleware, csrfMiddleware, deleteCategory);

export default router;
