import { Request, Response, NextFunction } from "express";

/**
 * A small in-memory rate limiter for sensitive, unauthenticated endpoints
 * (login, activation) where there is otherwise nothing stopping someone from
 * hammering the endpoint with guesses. Keyed by IP + route, with a sliding
 * window. Deliberately dependency-free (no express-rate-limit) so it needs no
 * extra install.
 *
 * Not meant to replace a proper rate limiter behind a load balancer/proxy in
 * a multi-instance deployment (counts reset on restart and are per-process),
 * but it closes the "unlimited guesses" gap for this single-instance app.
 */

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 10; // per IP, per route, per window

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

// Periodically drop old buckets so this Map doesn't grow forever.
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}, WINDOW_MS).unref();

export function authRateLimit(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip ?? req.socket.remoteAddress ?? "unknown";
  const key = `${ip}:${req.path}`;
  const now = Date.now();

  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + WINDOW_MS };
    buckets.set(key, bucket);
  }

  bucket.count += 1;

  if (bucket.count > MAX_ATTEMPTS) {
    const retryAfterSeconds = Math.ceil((bucket.resetAt - now) / 1000);
    res.setHeader("Retry-After", String(retryAfterSeconds));
    return res.status(429).json({
      message: "Demasiados intentos. Espera unos minutos antes de volver a intentarlo.",
    });
  }

  next();
}
