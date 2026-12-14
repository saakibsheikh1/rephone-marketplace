import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(3).max(150),
  brand: z.string().trim().min(2).max(50),
  price: z.number().int().positive(),
  originalPrice: z.number().int().positive(),
  storage: z.string().trim().min(1).max(30),
  ram: z.string().trim().min(1).max(30),
  color: z.string().trim().min(1).max(50),
  condition: z.enum(["Excellent", "Good", "Fair"]),
  batteryHealth: z.number().int().min(0).max(100),
  stock: z.number().int().min(0),
  warranty: z.string().trim().min(1).max(50),
  image: z.string().trim().max(500),
  description: z.string().trim().min(10).max(2000)
}).strict().refine(
  product => product.originalPrice >= product.price,
  {
    message: "Original price cannot be lower than selling price",
    path: ["originalPrice"]
  }
);
