import express, { Request, Response } from "express";
import catalyst from "zcatalyst-sdk-node";
import cookieParser from "cookie-parser";

import healthCheckRouter from "./routes/healthcheck.routes";
import authRoutes from "./routes/auth.routes";
import postRouter from "./routes/post.routes";
import userRouter from "./routes/user.routes";
import messageRouter from "./routes/message.routes";
import { apiRateLimit } from "./middleware/rate-limit.middleware";
import { ImageModerationError } from "./services/cloudinary.service";

const app = express();
app.set("trust proxy", 1);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());
app.use("/api/v1", apiRateLimit);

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
app.use("/api/v1/messages", messageRouter);

app.use((error: unknown, _req: Request, res: Response, next: express.NextFunction) => {
  if (error instanceof ImageModerationError) {
    res.status(error.status).json({ message: error.message });
    return;
  }
  next(error);
});

export default app;
