import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response, NextFunction } from "express";
import { authenticate, requireRole, requireStudent, requireTutor, requireCoordinator } from "./auth.js";
import { signToken } from "../utils/jwt.js";
import { UserRole } from "../types/index.js";

// Minimal fakes for req/res/next -- enough to drive the middleware without
// spinning up a real Express app or HTTP server.
function fakeReq(headers: Record<string, string> = {}): Request {
  return { headers } as unknown as Request;
}
function fakeRes(): Response {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("authenticate", () => {
  it("rejects a request with no Authorization header", () => {
    const req = fakeReq();
    const res = fakeRes();
    const next = vi.fn() as unknown as NextFunction;
    authenticate(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects a header that isn't 'Bearer <token>'", () => {
    const req = fakeReq({ authorization: "Basic abc123" });
    const res = fakeRes();
    const next = vi.fn() as unknown as NextFunction;
    authenticate(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects an invalid/forged token", () => {
    const req = fakeReq({ authorization: "Bearer not-a-real-token" });
    const res = fakeRes();
    const next = vi.fn() as unknown as NextFunction;
    authenticate(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("accepts a valid token, attaches req.user, and calls next()", () => {
    const token = signToken({ userId: "u1", role: UserRole.STUDENT });
    const req = fakeReq({ authorization: `Bearer ${token}` });
    const res = fakeRes();
    const next = vi.fn() as unknown as NextFunction;
    authenticate(req, res, next);
    expect(next).toHaveBeenCalledOnce();
    expect(req.user).toMatchObject({ userId: "u1", role: UserRole.STUDENT });
  });
});

describe("requireRole / requireStudent / requireTutor / requireCoordinator", () => {
  let res: Response;
  let next: NextFunction;

  beforeEach(() => {
    res = fakeRes();
    next = vi.fn() as unknown as NextFunction;
  });

  it("rejects when there is no authenticated user at all", () => {
    const req = fakeReq();
    requireStudent(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("blocks a student from a tutor-only route", () => {
    const req = fakeReq();
    req.user = { userId: "s1", role: UserRole.STUDENT };
    requireTutor(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("blocks a tutor from a coordinator-only route", () => {
    const req = fakeReq();
    req.user = { userId: "t1", role: UserRole.TUTOR };
    requireCoordinator(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("blocks a coordinator from a student-only route", () => {
    const req = fakeReq();
    req.user = { userId: "c1", role: UserRole.COORDINATOR };
    requireStudent(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("lets a student through a student-only route", () => {
    const req = fakeReq();
    req.user = { userId: "s1", role: UserRole.STUDENT };
    requireStudent(req, res, next);
    expect(next).toHaveBeenCalledOnce();
    expect(res.status).not.toHaveBeenCalled();
  });

  it("lets a tutor through a tutor-only route", () => {
    const req = fakeReq();
    req.user = { userId: "t1", role: UserRole.TUTOR };
    requireTutor(req, res, next);
    expect(next).toHaveBeenCalledOnce();
  });

  it("lets a coordinator through a coordinator-only route", () => {
    const req = fakeReq();
    req.user = { userId: "c1", role: UserRole.COORDINATOR };
    requireCoordinator(req, res, next);
    expect(next).toHaveBeenCalledOnce();
  });

  it("requireRole(...) with multiple roles allows any of them", () => {
    const multi = requireRole(UserRole.TUTOR, UserRole.COORDINATOR);
    const reqTutor = fakeReq();
    reqTutor.user = { userId: "t1", role: UserRole.TUTOR };
    multi(reqTutor, res, next);
    expect(next).toHaveBeenCalledOnce();

    const reqStudent = fakeReq();
    reqStudent.user = { userId: "s1", role: UserRole.STUDENT };
    const res2 = fakeRes();
    const next2 = vi.fn();
    multi(reqStudent, res2, next2);
    expect(res2.status).toHaveBeenCalledWith(403);
    expect(next2).not.toHaveBeenCalled();
  });
});
