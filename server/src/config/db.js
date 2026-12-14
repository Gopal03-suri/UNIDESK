import mongoose from 'mongoose';
import { env } from './env.js';

export const connectDB = async () => {
  if (env.MONGO_URI === 'PASTE_HERE') {
    throw new Error('MONGO_URI is not configured');
  }
  await mongoose.connect(env.MONGO_URI);
};
