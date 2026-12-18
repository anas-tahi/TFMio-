import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { env } from "../config/env.js";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Validation error",
      errors: err.errors.map((e) => ({ field: e.path.join("."), message: e.message })),
    });
  }

  // Mongo duplicate key
  if (typeof err === "object" && err !== null && "code" in err && (err as { code: number }).code === 11000) {
    return res.status(409).json({ message: "A record with that value already exists" });
  }

  console.error("Unhandled error:", err);
  // The real error is always logged above for debugging. What goes back to
  // the client is generic in production, so an unexpected failure (a bad
  // DB connection string, a stack trace, an internal file path, etc.) is
  // never leaked to whoever is calling the API.
  const message =
    env.nodeEnv !== "production" && err instanceof Error ? err.message : "Internal server error";
  return res.status(500).json({ message });
}
