import { Router } from "express";

import {
  listProducts,
  getProduct,
  addProduct,
  editProduct,
  removeProduct
} from "../controllers/product.controller.js";

import {
  requireAdmin
} from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", listProducts);
router.get("/:id", getProduct);

router.post("/", requireAdmin, addProduct);
router.put("/:id", requireAdmin, editProduct);
router.delete("/:id", requireAdmin, removeProduct);

export default router;
