import { rateLimit } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { getRedisClient } from "../services/redis.service";

function sharedStore(prefix: string) {
  const client = getRedisClient();
  if (!client) return undefined;
  return new RedisStore({
    prefix: `ysocial:rate:${prefix}:`,
    sendCommand: (...command: string[]) => client.sendCommand(command),
  });
}

function limiter(prefix: string, limit: number, windowMs: number) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    store: sharedStore(prefix),
    passOnStoreError: true,
    message: { message: "Too many requests. Please try again shortly." },
  });
}

export const apiRateLimit = limiter("api", 1200, 15 * 60 * 1000);
export const writeRateLimit = limiter("write", 120, 15 * 60 * 1000);
export const uploadRateLimit = limiter("upload", 20, 15 * 60 * 1000);
export const authRateLimit = limiter("auth", 10, 15 * 60 * 1000);
