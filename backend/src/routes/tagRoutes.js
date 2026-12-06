import { Router } from "express";

import {
  createTag,
  deleteTag,
  getTagById,
  getTags,
  updateTag,
} from "../controllers/tagController.js";
import developmentOnlyGuard from "../middleware/developmentOnlyGuard.js";

const router = Router();

router
  .route("/")
  .post(developmentOnlyGuard, createTag)
  .get(getTags);

router
  .route("/:id")
  .get(getTagById)
  .patch(developmentOnlyGuard, updateTag)
  .delete(developmentOnlyGuard, deleteTag);

export default router;
