import mongoose from "mongoose";

let databaseConnected = false;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn("MONGODB_URI is not configured. Starting with in-memory storage.");
    databaseConnected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000
    });
    databaseConnected = true;
    return true;
  } catch (error) {
    console.warn(`MongoDB unavailable (${error.message}). Starting with in-memory storage.`);
    databaseConnected = false;
    return false;
  }
}

export function isDatabaseConnected() {
  return databaseConnected;
}
