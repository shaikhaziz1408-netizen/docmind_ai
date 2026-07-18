import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let memoryServer: MongoMemoryServer | null = null;

const connectWithMemoryServer = async (): Promise<void> => {
  if (!memoryServer) {
    memoryServer = await MongoMemoryServer.create();
  }

  const memoryUri = memoryServer.getUri("docmind-ai");
  await mongoose.connect(memoryUri);
  process.env.MONGO_URI = memoryUri;
  console.log("[db] MongoDB memory server connected");
};

export const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    await connectWithMemoryServer();
    return;
  }
  try {
    await mongoose.connect(uri);
    console.log("[db] MongoDB connected");
  } catch (err) {
    console.warn("[db] MongoDB connection failed, falling back to in-memory MongoDB", err);
    await connectWithMemoryServer();
  }
};
