import { redisClient } from "../lib/redis.js";

// cache set
const setCache = async (
  key: string,
  data: unknown,
  ttl: number = 60, //in seconds
) => {
  await redisClient.set(key, JSON.stringify(data), {
    EX: ttl,
  });
};

// cache get
const getCache = async (key: string) => {
  const cachedData = await redisClient.get(key);

  if (!cachedData) {
    return null;
  }
  return JSON.parse(cachedData);
};

// cache delete
const deleteCache = async (key: string) => {
  await redisClient.del(key);
};

export const cacheService = {
  setCache,
  getCache,
  deleteCache,
};
