import "dotenv/config";

export const paymentConfig = {
  storeId: process.env.SSLCOMMERZ_STORE_ID!,
  storePassword: process.env.SSLCOMMERZ_STORE_PASSWORD!,
  isLive: process.env.SSLCOMMERZ_IS_LIVE === "true",
  clientUrl: process.env.CLIENT_URL || "http://localhost:3001",
  serverUrl: process.env.SERVER_URL || "http://localhost:5000",
};

if (!paymentConfig.storeId || !paymentConfig.storePassword) {
  throw new Error("SSLCommerz credentials are missing");
}
