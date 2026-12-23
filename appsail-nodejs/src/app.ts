import express, { Request, Response } from "express";
import cors from "cors";
import catalyst from "zcatalyst-sdk-node";
import cookieParser from "cookie-parser";

import healthCheckRouter from "./routes/healthcheck.routes";
import authRoutes from "./routes/auth.routes";
// import postRouter from "./routes/post.routes";
// import replyRouter from "./routes/reply.routes";
import userRouter from "./routes/user.routes";

const app = express();

app.use(
  cors({
    origin: [
      "https://ysocial.onslate.in/",
      "https://ysocial-client-pdcslwub.onslate.in",
      "http://localhost:5173",
    ],
    credentials: true,
  }),
);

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
app.use("/api/auth", authRoutes);
// app.use("/api/v1/posts", postRouter);
// app.use("/api/v1/replies", replyRouter);
app.use("/api/v1/user", userRouter);

export default app;
