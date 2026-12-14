import { Router } from "express";
import { requireAdmin } from "../middleware/auth.middleware.js";
import { listCustomers } from "../controllers/admin-customer.controller.js";

const router = Router();

router.get("/", requireAdmin, listCustomers);

export default router;
