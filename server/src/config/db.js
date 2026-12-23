import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000 });

  // Build the unique indexes (email, PRN, one application per drive) before
  // the API accepts requests, because duplicate checks rely on them.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));

  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}
