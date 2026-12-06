import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  getCurrentAdmin,
  login,
  logout,
} from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import csrfMiddleware from "../middleware/csrfMiddleware.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({
      success: false,
      message: "Too many login attempts. Please try again later.",
    }),
});

router.post("/login", csrfMiddleware, loginLimiter, login);
router.post("/logout", csrfMiddleware, logout);
router.get("/me", authMiddleware, getCurrentAdmin);

export default router;
