import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  placeOrder,
  listOrders,
  listCustomerOrders
} from "../controllers/order.controller.js";

import {
  requireAdmin
} from "../middleware/auth.middleware.js";

import {
  requireCustomer
} from "../middleware/customer-auth.middleware.js";

const router = Router();

const orderLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many order requests"
  }
});

router.post("/", requireCustomer, orderLimiter, placeOrder);

router.get("/my-orders", requireCustomer, listCustomerOrders);

router.get("/", requireAdmin, listOrders);

export default router;
