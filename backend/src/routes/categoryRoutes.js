import { Router } from "express";

import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategoryById,
  updateCategory,
} from "../controllers/categoryController.js";
import developmentOnlyGuard from "../middleware/developmentOnlyGuard.js";

const router = Router();

router
  .route("/")
  .post(developmentOnlyGuard, createCategory)
  .get(getCategories);

router
  .route("/:id")
  .get(getCategoryById)
  .patch(developmentOnlyGuard, updateCategory)
  .delete(developmentOnlyGuard, deleteCategory);

export default router;
