import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";

import productRoutes from "./routes/product.routes.js";
import authRoutes from "./routes/auth.routes.js";
import orderRoutes from "./routes/order.routes.js";
import customerAuthRoutes from "./routes/customer-auth.routes.js";
import adminCustomerRoutes from "./routes/admin-customer.routes.js";

import {
  notFound,
  errorHandler
} from "./middleware/error.middleware.js";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("A secure JWT_SECRET is required");
}

const app = express();

app.disable("x-powered-by");
app.use(helmet());

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => {
  res.json({
    success: true,
    service: "RePhone Backend API",
    status: "healthy",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/customer/auth", customerAuthRoutes);
app.use("/api/admin/customers", adminCustomerRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;

