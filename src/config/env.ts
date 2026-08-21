import dotenv from "dotenv";
import { envValidate } from "./env.validate.js";

dotenv.config();

const envVariables = envValidate();

export const env = {
  port: envVariables.PORT,
  nodeEnv: envVariables.NODE_ENV,
  databaseURL: envVariables.DATABASE_URL,
  redisURL: envVariables.REDIS_URL,
  smtpUser: envVariables.SMTP_USER,
  smtpPass: envVariables.SMTP_PASS,
  smtpHost: envVariables.SMTP_HOST,
  smtpPort: envVariables.SMTP_PORT,
  smtpFrom: envVariables.SMTP_FROM,
  sslStoreID: envVariables.SSL_STORE_ID,
  sslStorePassword: envVariables.SSL_STORE_PASSWORD,
  sslIsLive: envVariables.SSL_IS_LIVE === "true",
  backendURL: envVariables.BACKEND_URL,
};
