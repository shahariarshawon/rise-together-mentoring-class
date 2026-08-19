import { createClient } from "redis";
import { env } from "../config/env.js";

export const redisClient = createClient({
  url: env.redisURL,
});

redisClient.on("connect", () => {
  console.log("redis connected");
});

redisClient.on("error", (err) => {
  console.log("Redis error: ", err);
});

redisClient.on("ready", () => {
  console.log("Redis ready");
});

export const connectRedis = async () => {
  await redisClient.connect();
};

export const disconnectRedis = async () => {
  if (redisClient.isOpen) {
    await redisClient.quit();
  }
};
