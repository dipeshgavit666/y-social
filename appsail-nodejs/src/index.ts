import "dotenv/config";
import mongoose from "mongoose";
import { createServer } from "node:http";
import { WebSocketServer } from "ws";
import { connectDB } from "./config/db";
import { verifyAccessToken } from "./middlewares/auth.middleware";
import { addMessageSocket } from "./services/message-sockets.service";
import { closeRedis, initializeRedis } from "./services/redis.service";
import { closeFeedDistributionQueue, initializeFeedDistributionQueue } from "./services/feed-queue.service";

async function startServer() {
  try {
    await connectDB();
    console.log("MongoDB connected successfully! Starting server...");
    await initializeRedis();
    await initializeFeedDistributionQueue();
    const appModule = await import("./app.js");
    const app = appModule.default.default;

    const PORT =
      Number(process.env.X_ZOHO_CATALYST_LISTEN_PORT ?? process.env.PORT) || 9000;

    const server = createServer(app);
    const messageSockets = new WebSocketServer({ noServer: true, maxPayload: 1024 });
    server.on("upgrade", (request, socket, head) => {
      const requestUrl = new URL(request.url ?? "/", "http://localhost");
      if (requestUrl.pathname !== "/api/v1/messages/ws") {
        socket.destroy();
        return;
      }
      const origin = request.headers.origin;
      const configuredOrigin = process.env.FRONTEND_ORIGIN;
      const localOrigin = origin === "http://localhost:5173" || origin === "http://127.0.0.1:5173";
      if (origin && (configuredOrigin ? origin !== configuredOrigin : process.env.NODE_ENV === "production" || !localOrigin)) {
        socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
        socket.destroy();
        return;
      }
      const cookieHeader = request.headers.cookie ?? "";
      const token = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith("access_token="))?.slice("access_token=".length);
      if (!token) {
        socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
        socket.destroy();
        return;
      }
      try {
        const userId = verifyAccessToken(decodeURIComponent(token));
        messageSockets.handleUpgrade(request, socket, head, (webSocket) => {
          addMessageSocket(userId, webSocket);
          webSocket.send(JSON.stringify({ type: "connection:ready" }));
        });
      } catch {
        socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
        socket.destroy();
      }
    });
    server.listen(PORT, "0.0.0.0", () => {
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
          await closeFeedDistributionQueue();
          await closeRedis();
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
