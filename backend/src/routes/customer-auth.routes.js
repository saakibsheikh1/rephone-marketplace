import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  registerCustomer,
  loginCustomer,
  getCustomerProfile
} from "../controllers/customer-auth.controller.js";

import {
  requireCustomer
} from "../middleware/customer-auth.middleware.js";

const router = Router();

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts"
  }
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts"
  }
});

router.post("/register", registerLimiter, registerCustomer);
router.post("/login", loginLimiter, loginCustomer);
router.get("/me", requireCustomer, getCustomerProfile);

export default router;
