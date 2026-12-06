import { Router } from "express";

import { getAdminArticles } from "../controllers/articleController.js";
import developmentOnlyGuard from "../middleware/developmentOnlyGuard.js";

const router = Router();

router.get("/", developmentOnlyGuard, getAdminArticles);

export default router;
