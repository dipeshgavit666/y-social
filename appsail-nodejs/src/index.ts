import catalyst from "zcatalyst-sdk-node";
import express, { Request, Response } from "express";
import { RequestType } from "zcatalyst-sdk-node/lib/utils/api-request";

const app = express();

app.use(express.json());

// Health check
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "OK",
    message: "Y Social API is running",
  });
});

// Catalyst SDK initialization
app.get("/", (req: Request, res: Response) => {
  const catalystApp = catalyst.initialize(req);

  res.status(200).json({
    message: "Welcome to Y Social API",
  });
});

const PORT = Number(process.env.X_ZOHO_CATALYST_LISTEN_PORT) || 9000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
