import cors from "cors";
import express from "express";
import taskRoutes from "./routes/tasks.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (req, res) => {
    res.json({ success: true, message: "API is healthy" });
  });

  app.use("/api/tasks", taskRoutes);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
