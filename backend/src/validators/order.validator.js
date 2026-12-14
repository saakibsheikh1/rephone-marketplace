import { z } from "zod";

export const orderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().email(),
    phone: z.string().regex(/^[0-9]{10}$/),
    address: z.string().min(5).max(500),
    city: z.string().min(2).max(100),
    state: z.string().min(2).max(100),
    pincode: z.string().regex(/^[0-9]{6}$/)
  }),
  items: z.array(z.object({
    id: z.string().min(1).max(100),
    quantity: z.number().int().min(1).max(20)
  })).min(1).max(20)
});
