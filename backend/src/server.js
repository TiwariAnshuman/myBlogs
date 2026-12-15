
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import { getClientOrigins } from "./config/clientOrigins.js";
import { validateAuthConfig } from "./config/auth.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import tagRoutes from "./routes/tagRoutes.js";
import articleRoutes from "./routes/articleRoutes.js";
import adminArticleRoutes from "./routes/adminArticleRoutes.js";
import adminUploadRoutes from "./routes/adminUploadRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import adminCommentRoutes from "./routes/adminCommentRoutes.js";
import adminSettingsRoutes from "./routes/settingsRoutes.js";
import errorMiddleware, {
  notFoundMiddleware,
} from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();
const clientOrigins = getClientOrigins();

app.use(helmet());

app.use(
  cors({
    origin: clientOrigins,
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json({ limit: "2mb" }));

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Personal Blog API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/tags", tagRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/admin/articles", adminArticleRoutes);
app.use("/api/admin/upload", adminUploadRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/admin/comments", adminCommentRoutes);
app.use("/api/admin/settings", adminSettingsRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;
const HOST =
  process.env.NODE_ENV === "production"
    ? process.env.HOST || "0.0.0.0"
    : "127.0.0.1";

// Connect database before starting server
const startServer = async () => {
  try {
    validateAuthConfig();
    await connectDB();

    app.listen(PORT, HOST, () => {
      console.log(`Server running on http://${HOST}:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
