import catalyst from "zcatalyst-sdk-node";
import express, { Request, Response } from "express";
import cors from "cors";

const app = express();
app.use(
  cors({
    origin: [
      "https://ysocial-client-pdcslwub.onslate.in",
      "http://localhost:5173",
    ],
  }),
);
app.use(express.json());

// Health check
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "OK",
    message: "Y Social API is running. Hello!!",
  });
});

// Simple test endpoint used by the frontend
app.get("/api/hello", (_req: Request, res: Response) => {
  res.status(200).json({
    message: "Hello from the Y Social backend!, how are you?",
    service: "appsail",
    timestamp: new Date().toISOString(),
  });
});

// Catalyst SDK initialization check
app.get("/", (req: Request, res: Response) => {
  const catalystApp = catalyst.initialize(
    req as unknown as Record<string, unknown>,
  );

  res.status(200).json({
    message: "Welcome to Y Social API",
    catalyst: Boolean(catalystApp),
  });
});

const PORT = Number(process.env.X_ZOHO_CATALYST_LISTEN_PORT) || 9000;

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

process.on("SIGTERM", () => {
  server.close(() => process.exit(0));
});
