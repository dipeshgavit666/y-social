import mongoose from "mongoose";
import { User } from "../models/user.models";

export const connectDB = async () => {
  const mongouri = process.env.MONGO_URI;
  try {
    if (!mongouri) {
      throw new Error("MONGO_URI environment variable is not set");
    }
    // Run index changes explicitly so legacy users without email addresses do
    // not block registration after email auth was introduced.
    await mongoose.connect(mongouri, { autoIndex: false });

    const indexes = await User.collection.indexes();
    // Keep legacy Clerk IDs unique without indexing accounts that lack one.
    const clerkIndex = indexes.find(
      (index) => Object.keys(index.key).length === 1 && index.key.clerkId === 1 && index.unique === true,
    );
    if (clerkIndex && clerkIndex.sparse !== true && !clerkIndex.partialFilterExpression) {
      try {
        await User.collection.dropIndex(clerkIndex.name!);
      } catch (error) {
        // Another instance may have already replaced the legacy index.
        const remaining = await User.collection.indexes();
        if (remaining.some((index) => index.name === clerkIndex.name && index.sparse !== true)) throw error;
      }
      await User.collection.createIndex(
        { clerkId: 1 },
        { unique: true, sparse: true, name: clerkIndex.name },
      );
    }
    const emailIndex = indexes.find(
      (index) => Object.keys(index.key).length === 1 && index.key.email === 1,
    );
    if (emailIndex && emailIndex.sparse !== true) {
      try {
        await User.collection.dropIndex(emailIndex.name!);
      } catch (error) {
        // Multiple AppSail instances can start together; accept a concurrent
        // drop only if the old index is already gone.
        const remaining = await User.collection.indexes();
        const stillPresent = remaining.some((index) => index.name === emailIndex.name);
        if (stillPresent) throw error;
      }
    }

    await User.collection.createIndex(
      { email: 1 },
      { unique: true, sparse: true, name: "email_1" },
    );

    // autoIndex is disabled on connect to make the email migration happen
    // first. Recreate any declared model indexes after it completes.
    await Promise.all(
      mongoose.modelNames().map((modelName) => mongoose.model(modelName).createIndexes()),
    );

    console.log(
      `MongoDB connected successfully to ${mongoose.connection.host}:${mongoose.connection.port}/${mongoose.connection.name}`,
    );
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
};
