import { Router } from "express";
import { login, me, verifyActivation, completeActivation } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.js";
import { authRateLimit } from "../middleware/rateLimit.js";

const router = Router();

// Accounts are pre-created by the administration and activated with a code —
// there is no public self-registration endpoint. (A /register controller
// used to exist here with no restriction on `role`, letting anyone create a
// coordinator account for any degree; it was never used by the app's own UI,
// so it was removed rather than locked down.)
router.post("/login", authRateLimit, login);
router.get("/me", authenticate, me);
router.post("/activate/verify", authRateLimit, verifyActivation);
router.post("/activate/complete", authRateLimit, completeActivation);

export default router;
