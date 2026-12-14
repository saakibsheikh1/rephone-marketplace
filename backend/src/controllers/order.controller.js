import {
  createOrder,
  getAllOrders,
  getCustomerOrders
} from "../services/order.service.js";

import {
  orderSchema
} from "../validators/order.validator.js";

export async function placeOrder(req, res, next) {
  try {
    const validation = orderSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid order data",
        errors: validation.error.issues
      });
    }

    const order = await createOrder(
      validation.data,
      req.user.sub
    );

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: {
        orderId: order.orderId,
        items: order.items,
        total: order.total,
        status: order.status,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt
      }
    });

  } catch (error) {
    next(error);
  }
}

export async function listOrders(req, res, next) {
  try {
    const orders = await getAllOrders();

    res.json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    next(error);
  }
}

export async function listCustomerOrders(req, res, next) {
  try {
    const orders = await getCustomerOrders(req.user.sub);

    res.json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    next(error);
  }
}
