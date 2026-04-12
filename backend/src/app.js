import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import laundryRoutes from "./routes/laundryRoutes.js";
import queryRoutes from "./routes/queryRoutes.js";
import lotsRoutes from "./routes/lotsRoutes.js";

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_URL || "http://localhost:5173",
    })
  );
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ message: "Laundry Management API is running" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/students", studentRoutes);
  app.use("/api/laundry", laundryRoutes);
  app.use("/api/queries", queryRoutes);
  app.use("/api/lots", lotsRoutes);

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  });

  return app;
};
