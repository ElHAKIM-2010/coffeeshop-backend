import dotenv from 'dotenv';

dotenv.config();

const required = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'JWT_SECRET'] as const;
for (const key of required) {
  if (process.env[key] === undefined) {
    throw new Error(`Environment variable ${key} is required`);
  }
}

export const env = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET as string,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  dbHost: process.env.DB_HOST as string,
  dbPort: parseInt(process.env.DB_PORT || '3306', 10),
  dbUser: process.env.DB_USER as string,
  dbPassword: process.env.DB_PASSWORD as string,
  dbName: process.env.DB_NAME as string,
  sslCa: process.env.SSL_CA || undefined,
  dbSsl: process.env.DB_SSL !== 'false',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};
