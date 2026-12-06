import { Router } from "express";

import {
  createTag,
  deleteTag,
  getTagById,
  getTags,
  updateTag,
} from "../controllers/tagController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import csrfMiddleware from "../middleware/csrfMiddleware.js";

const router = Router();

router
  .route("/")
  .post(authMiddleware, csrfMiddleware, createTag)
  .get(getTags);

router
  .route("/:id")
  .get(getTagById)
  .patch(authMiddleware, csrfMiddleware, updateTag)
  .delete(authMiddleware, csrfMiddleware, deleteTag);

export default router;
