import app from "./app";
import { connectDB } from "./config/db";
import "dotenv/config";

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
