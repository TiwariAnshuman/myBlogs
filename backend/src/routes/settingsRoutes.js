import { Router } from "express";

import {
  getAdminSettings,
  updateAdminSettings,
} from "../controllers/settingsController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import csrfMiddleware from "../middleware/csrfMiddleware.js";

const router = Router();

router.get("/", authMiddleware, getAdminSettings);
router.put("/", authMiddleware, csrfMiddleware, updateAdminSettings);

export default router;
