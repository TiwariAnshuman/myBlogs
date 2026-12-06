
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import tagRoutes from "./routes/tagRoutes.js";
import articleRoutes from "./routes/articleRoutes.js";
import adminArticleRoutes from "./routes/adminArticleRoutes.js";
import errorMiddleware, {
  notFoundMiddleware,
} from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();
const clientOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());

app.use(
  cors({
    origin: clientOrigins,
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Personal Blog API is running",
  });
});

app.use("/api/categories", categoryRoutes);
app.use("/api/tags", tagRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/admin/articles", adminArticleRoutes);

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
