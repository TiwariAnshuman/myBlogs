import { Router } from "express";

import { deleteComment, getAdminComments } from "../controllers/commentController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import csrfMiddleware from "../middleware/csrfMiddleware.js";

const router = Router();

router.get("/", authMiddleware, getAdminComments);
router.delete("/:id", authMiddleware, csrfMiddleware, deleteComment);

export default router;
