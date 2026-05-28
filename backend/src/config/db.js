import mongoose from "mongoose";
import { env } from "./env.js";

let dbConnected = false;

export async function connectDatabase() {
  if (!env.mongoUri) {
    console.warn("MONGODB_URI is not configured. Running without persistence.");
    dbConnected = false;
    return false;
  }

  try {
    await mongoose.connect(env.mongoUri);
    dbConnected = true;
    console.log("MongoDB connected");
    return true;
  } catch (error) {
    dbConnected = false;
    console.warn(`MongoDB connection failed: ${error.message}`);
    return false;
  }
}

export function isDatabaseConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}
