import { describe, it, expect } from "vitest";
import { signToken, verifyToken } from "./jwt.js";
import { UserRole } from "../types/index.js";
import jwt from "jsonwebtoken";

describe("signToken / verifyToken", () => {
  it("round-trips a payload: what you sign is what you get back", () => {
    const payload = { userId: "abc123", role: UserRole.STUDENT };
    const token = signToken(payload);
    const decoded = verifyToken(token);
    expect(decoded.userId).toBe(payload.userId);
    expect(decoded.role).toBe(payload.role);
  });

  it("preserves the role across all three roles", () => {
    for (const role of [UserRole.STUDENT, UserRole.TUTOR, UserRole.COORDINATOR]) {
      const token = signToken({ userId: "u1", role });
      expect(verifyToken(token).role).toBe(role);
    }
  });

  it("rejects a garbage token", () => {
    expect(() => verifyToken("not-a-real-token")).toThrow();
  });

  it("rejects a token signed with a different secret", () => {
    // Simulates a forged token: jwt.sign with the wrong key should never verify.
    const forged = jwt.sign({ userId: "attacker", role: UserRole.COORDINATOR }, "wrong-secret");
    expect(() => verifyToken(forged)).toThrow();
  });

  it("rejects an empty string", () => {
    expect(() => verifyToken("")).toThrow();
  });
});
