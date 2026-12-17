import catalyst from "zcatalyst-sdk-node";
import express, { Request, Response } from "express";
import cors from "cors";
import { connectDB } from "./config/db";
import "dotenv/config";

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

// Start server only after MongoDB connects
async function startServer() {
  try {
    await connectDB();

    console.log("MongoDB connected successfully! Starting server...");

    const PORT = Number(process.env.X_ZOHO_CATALYST_LISTEN_PORT) || 9000;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
}

startServer();
