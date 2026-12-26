import { createClient } from "redis";

const redisUrl = process.env.REDIS_URL;
const client = redisUrl ? createClient({ url: redisUrl }) : null;
let redisReady = false;
const REDIS_COMMAND_TIMEOUT_MS = 1000;

if (client) {
  client.on("error", (error) => {
    redisReady = false;
    console.warn("Redis connection error:", error.message);
  });
  client.on("ready", () => { redisReady = true; });
  client.on("end", () => { redisReady = false; });
}

export async function initializeRedis() {
  if (!client) {
    console.warn("REDIS_URL is not set; cache and rate limits will use per-instance memory.");
    return false;
  }
  try {
    await client.connect();
    redisReady = true;
    console.log("Redis connected");
    return true;
  } catch (error) {
    redisReady = false;
    console.warn("Redis unavailable; using per-instance memory:", error instanceof Error ? error.message : error);
    return false;
  }
}

export function getRedisClient() {
  return redisReady ? client : null;
}

export async function withRedisTimeout<T>(operation: Promise<T>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operation,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error(`Redis command timed out after ${REDIS_COMMAND_TIMEOUT_MS}ms`)), REDIS_COMMAND_TIMEOUT_MS);
        timer.unref?.();
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function closeRedis() {
  if (client?.isOpen) await client.quit().catch(() => undefined);
  redisReady = false;
}
