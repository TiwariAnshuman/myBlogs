import { Router } from "express";

import { deleteComment, updateComment } from "../controllers/commentController.js";
import readerAuthMiddleware from "../middleware/readerAuthMiddleware.js";
import csrfMiddleware from "../middleware/csrfMiddleware.js";

const router = Router();

router.patch("/:id", readerAuthMiddleware, csrfMiddleware, updateComment);
router.delete("/:id", readerAuthMiddleware, csrfMiddleware, deleteComment);

export default router;
