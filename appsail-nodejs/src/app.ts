import express, { Request, Response } from "express";
import cors from "cors";
import catalyst from "zcatalyst-sdk-node";
import cookieParser from "cookie-parser";

import healthCheckRouter from "./routes/healthcheck.routes";
import authRoutes from "./routes/auth.routes";
import postRouter from "./routes/post.routes";
import userRouter from "./routes/user.routes";

const app = express();

const configuredOrigins = (process.env.CORS_ORIGIN ?? "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);
const allowedOrigins = new Set([
  "https://ysocial.onslate.in",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...configuredOrigins,
]);

if (process.env.NODE_ENV !== "production") {
  app.use(
    cors({
      origin: [...allowedOrigins],
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );
}

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// Test endpoint
app.get("/api/hello", (_req: Request, res: Response) => {
  res.status(200).json({
    message: "Hello from the Y Social backend!",
    service: "appsail",
    timestamp: new Date().toISOString(),
  });
});

// Catalyst SDK initialization
app.get("/", (req: Request, res: Response) => {
  const catalystApp = catalyst.initialize(
    req as unknown as Record<string, unknown>,
  );

  res.status(200).json({
    message: "Welcome to Y Social API",
    catalyst: Boolean(catalystApp),
  });
});

app.use("/api/v1/healthcheck", healthCheckRouter);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/posts", postRouter);
app.use("/api/v1/user", userRouter);

export default app;
