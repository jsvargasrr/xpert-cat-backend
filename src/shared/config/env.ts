import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: parseInt(process.env.PORT ?? '5100', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  mongodbUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/xpert',
  theCatApiKey: process.env.THECATAPI_KEY ?? '',
  theCatApiBaseUrl: process.env.THECATAPI_BASE_URL ?? 'https://api.thecatapi.com/v1',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:4200',
} as const;
