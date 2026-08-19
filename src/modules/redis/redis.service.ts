import { redisClient } from "../../lib/redis.js";

interface SetValuePayload {
  key: string;
  value: string;
  ttl?: number;
}

const setValue = async ({ key, value, ttl }: SetValuePayload) => {
  if (ttl) {
    await redisClient.set(key, value, { EX: ttl });
  } else {
    await redisClient.set(key, value);
  }
  const remainingTTL = await redisClient.ttl(key);
  return {
    key,
    value,
    ttl: remainingTTL,
  };
};

const getValue = async (key: string) => {
  const value = await redisClient.get(key);
  const ttl = await redisClient.ttl(key);
  return {
    key,
    value,
    ttl,
  };
};

const deleteValue = async (key: string) => {
  const result = await redisClient.del(key);
  return {
    key,
    deleted: result === 1,
  };
};

const existsValue = async (key: string) => {
  const result = await redisClient.exists(key);
  return {
    key,
    exists: result === 1,
  };
};

// redis Data Types

const dataTypes = async () => {
  // 1. string
  await redisClient.set("course:name", "Redis Tutorial");
  const stringResult = redisClient.get("course:name");

  // 2 hash
  await redisClient.hSet("course:1", {
    name: "Redis Tutorial",
    intructor: "Rise Together",
    price: "0 Taka",
  });

  const hashedResult = redisClient.hGetAll("course:1");

  // 3. list
  await redisClient.rPush("course:topics", [
    "Redis Fundamental",
    "Redis OTP",
    "Message Queue",
  ]);

  const listResult = redisClient.lRange("course:topics", 0, -1);
};

export const redisService={ setValue, getValue, deleteValue, existsValue, dataTypes };
