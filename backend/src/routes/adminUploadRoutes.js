import { Router } from "express";

import {
  deleteAdminImage,
  getAdminImages,
  uploadAdminImage,
} from "../controllers/imageUploadController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import csrfMiddleware from "../middleware/csrfMiddleware.js";
import { parseImageUpload } from "../middleware/imageUploadMiddleware.js";

const router = Router();

router.get("/", authMiddleware, getAdminImages);
router.post(
  "/",
  authMiddleware,
  csrfMiddleware,
  parseImageUpload,
  uploadAdminImage
);
router.delete("/:assetId", authMiddleware, csrfMiddleware, deleteAdminImage);

export default router;
