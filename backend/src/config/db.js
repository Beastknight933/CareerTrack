import mongoose from 'mongoose';
import { config } from './env.js';

/**
 * Global cache for MongoDB connection across serverless / express invocations
 */
let cached = global.mongooseConnection;

if (!cached) {
  cached = global.mongooseConnection = { conn: null, promise: null };
}

export const connectDB = async (customUri = null) => {
  const uri = customUri || config.mongodbUri;

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    };

    cached.promise = mongoose.connect(uri, opts).then((m) => {
      if (!config.isTest) {
        console.log(`[Database] MongoDB connected successfully to ${m.connection.host}/${m.connection.name}`);
      }
      return m;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    console.error(`[Database Error] Failed to connect to MongoDB: ${error.message}`);
    throw error;
  }

  return cached.conn;
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    cached.conn = null;
    cached.promise = null;
  }
};
