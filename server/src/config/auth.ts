import "dotenv/config";

const requiredEnv = (key: string): string => {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }

  return value;
};

export const authConfig = {
  accessTokenSecret: requiredEnv("JWT_ACCESS_SECRET"),
  refreshTokenSecret: requiredEnv("JWT_REFRESH_SECRET"),
  accessTokenExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
  refreshTokenExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  isProduction: process.env.NODE_ENV === "production",
};
