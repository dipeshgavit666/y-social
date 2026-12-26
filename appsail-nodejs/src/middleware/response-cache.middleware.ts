import { createHash } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { getRedisClient, withRedisTimeout } from "../services/redis.service";

type Entry = { value: string; expiresAt: number };
const memoryCache = new Map<string, Entry>();
const MAX_MEMORY_ENTRIES = 500;

function memoryGet(key: string) {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    memoryCache.delete(key);
    return null;
  }
  memoryCache.delete(key);
  memoryCache.set(key, entry);
  return entry.value;
}

function memorySet(key: string, value: string, ttlSeconds: number) {
  memoryCache.delete(key);
  memoryCache.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  while (memoryCache.size > MAX_MEMORY_ENTRIES) {
    const oldest = memoryCache.keys().next().value;
    if (!oldest) break;
    memoryCache.delete(oldest);
  }
}

async function readCache(key: string) {
  const client = getRedisClient();
  if (client) {
    try { return await withRedisTimeout(client.get(key)); } catch { /* use local fallback */ }
  }
  return memoryGet(key);
}

async function writeCache(key: string, value: string, ttlSeconds: number) {
  const client = getRedisClient();
  if (client) {
    try {
      await withRedisTimeout(client.set(key, value, { EX: ttlSeconds }));
      return;
    } catch { /* use local fallback */ }
  }
  memorySet(key, value, ttlSeconds);
}

export function cacheGet(ttlSeconds: number) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== "GET") return next();
    const scope = String(res.locals.userId ?? "anonymous");
    const digest = createHash("sha256").update(`${scope}:${req.originalUrl}`).digest("hex");
    const key = `ysocial:http:v1:${digest}`;
    res.setHeader("Cache-Control", "private, no-store");

    try {
      const cached = await readCache(key);
      if (cached) {
        res.setHeader("X-Cache", "HIT");
        res.status(200).json(JSON.parse(cached));
        return;
      }
    } catch {
      // A malformed/stale cache value is ignored and replaced by the controller result.
    }

    res.setHeader("X-Cache", "MISS");
    const sendJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try { void writeCache(key, JSON.stringify(body), ttlSeconds); } catch { /* cache is best effort */ }
      }
      return sendJson(body);
    }) as Response["json"];
    next();
  };
}
