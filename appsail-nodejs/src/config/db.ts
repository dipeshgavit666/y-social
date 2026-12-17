import mongoose from "mongoose";

export const connectDB = async () => {
  const mongouri = process.env.MONGO_URI;
  try {
    if (!mongouri) {
      throw new Error("MONGO_URI environment variable is not set");
    }
    await mongoose.connect(mongouri);

    console.log(
      `MongoDB connected successfully to ${mongoose.connection.host}:${mongoose.connection.port}/${mongoose.connection.name}`,
    );
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
};
