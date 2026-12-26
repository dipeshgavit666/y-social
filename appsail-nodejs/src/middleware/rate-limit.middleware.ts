import { rateLimit } from "express-rate-limit";

function limiter(limit: number, windowMs: number) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests. Please try again shortly." },
  });
}

export const apiRateLimit = limiter(1200, 15 * 60 * 1000);
export const writeRateLimit = limiter(120, 15 * 60 * 1000);
export const uploadRateLimit = limiter(20, 15 * 60 * 1000);
export const authRateLimit = limiter(10, 15 * 60 * 1000);
