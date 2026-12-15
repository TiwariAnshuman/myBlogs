import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  getMe,
  login,
  logout,
  register,
  updateMe,
  uploadAvatar,
} from "../controllers/userAuthController.js";
import readerAuthMiddleware from "../middleware/readerAuthMiddleware.js";
import csrfMiddleware from "../middleware/csrfMiddleware.js";
import { parseImageUpload } from "../middleware/imageUploadMiddleware.js";

const router = Router();

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) =>
    res.status(429).json({
      success: false,
      message: "Too many registration attempts. Please try again later.",
    }),
});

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

router.post("/register", csrfMiddleware, registerLimiter, register);
router.post("/login", csrfMiddleware, loginLimiter, login);
router.post("/logout", csrfMiddleware, logout);
router.get("/me", readerAuthMiddleware, getMe);
router.patch("/me", readerAuthMiddleware, csrfMiddleware, updateMe);
router.post(
  "/me/avatar",
  readerAuthMiddleware,
  csrfMiddleware,
  parseImageUpload,
  uploadAvatar
);

export default router;
