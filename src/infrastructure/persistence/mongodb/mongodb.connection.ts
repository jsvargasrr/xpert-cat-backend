import mongoose from 'mongoose';
import { env } from '../../../shared/config/env';

export async function connectMongo(): Promise<void> {
  await mongoose.connect(env.mongodbUri);
}

export async function disconnectMongo(): Promise<void> {
  await mongoose.disconnect();
}
