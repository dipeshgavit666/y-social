import "dotenv/config";
import mongoose from "mongoose";
import app from "./app";
import { connectDB } from "./config/db";

async function startServer() {
  try {
    await connectDB();
    console.log("MongoDB connected successfully! Starting server...");

    const PORT =
      Number(process.env.X_ZOHO_CATALYST_LISTEN_PORT ?? process.env.PORT) || 9000;

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });

    let shuttingDown = false;

    const shutdown = (signal: string, exitCode = 0) => {
      if (shuttingDown) return;
      shuttingDown = true;
      console.log(`${signal} received, shutting down...`);

      setTimeout(() => {
        console.error("Shutdown timed out, forcing exit");
        process.exit(1);
      }, 10_000).unref();

      server.close(async (err) => {
        try {
          await mongoose.disconnect();
          console.log("Server and MongoDB closed");
          process.exit(err ? 1 : exitCode);
        } catch (dbError) {
          console.error("Error closing MongoDB:", dbError);
          process.exit(1);
        }
      });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));

    process.on("unhandledRejection", (reason) => {
      console.error("Unhandled rejection:", reason);
      shutdown("unhandledRejection", 1);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
}

startServer();
