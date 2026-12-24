import express from "express";
import type { Request, Response } from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import cookieParser from "cookie-parser";
import cors from "cors";
const app = express();

dotenv.config();

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://skill-bridge-peach-eight.vercel.app",
    ],
    credentials: true,
  }),
);

app.use(cookieParser());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

import routes from "./routes/index.js";

app.use("/api/v1", routes);

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "SkillBridge API is running!",
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`SkillBridge server running on port ${PORT}`);
  });
};

startServer();
