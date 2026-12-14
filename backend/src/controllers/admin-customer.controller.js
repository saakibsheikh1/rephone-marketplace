import { ScanCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, tables } from "../config/dynamodb.js";
import { getAllOrders } from "../services/order.service.js";

export async function listCustomers(req, res, next) {
  try {
    const users = [];
    let lastKey;

    do {
      const result = await docClient.send(
        new ScanCommand({
          TableName: tables.users,
          FilterExpression: "#role = :role",
          ProjectionExpression:
            "#name, email, phone, #role, createdAt, lastLoginAt",
          ExpressionAttributeNames: {
            "#role": "role",
            "#name": "name"
          },
          ExpressionAttributeValues: {
            ":role": "customer"
          },
          ExclusiveStartKey: lastKey
        }),
        { abortSignal: AbortSignal.timeout(10000) }
      );

      users.push(...(result.Items || []));
      lastKey = result.LastEvaluatedKey;
    } while (lastKey);

    const orders = await getAllOrders();
    const ordersByCustomer = new Map();

    for (const order of orders) {
      if (!order.customerEmail) continue;

      const customerOrders =
        ordersByCustomer.get(order.customerEmail) || [];

      customerOrders.push({
        orderId: order.orderId,
        items: (order.items || []).map(item => ({
          name: item.name,
          quantity: item.quantity,
          subtotal: item.subtotal
        })),
        total: order.total,
        status: order.status,
        createdAt: order.createdAt,
        paymentMethod: order.paymentMethod
      });

      ordersByCustomer.set(
        order.customerEmail,
        customerOrders
      );
    }

    const customers = users.map(user => {
      const customerOrders =
        ordersByCustomer.get(user.email) || [];

      const totalOrderValue = customerOrders
        .filter(order => order.status === "Confirmed")
        .reduce((sum, order) => sum + Number(order.total || 0), 0);

      return {
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: "customer",
        createdAt: user.createdAt || null,
        lastLoginAt: user.lastLoginAt || null,
        totalOrders: customerOrders.length,
        totalOrderValue,
        orders: customerOrders
      };
    });

    customers.sort((a, b) =>
      (b.createdAt || "").localeCompare(a.createdAt || "")
    );

    const purchasingCustomers = customers.filter(
      customer => customer.totalOrders > 0
    ).length;

    res.set("Cache-Control", "no-store");

    res.json({
      success: true,
      count: customers.length,
      stats: {
        totalCustomers: customers.length,
        purchasingCustomers,
        nonPurchasingCustomers:
          customers.length - purchasingCustomers,
        totalOrders: customers.reduce(
          (sum, customer) => sum + customer.totalOrders, 0
        ),
        totalOrderValue: customers.reduce(
          (sum, customer) => sum + customer.totalOrderValue, 0
        )
      },
      customers
    });
  } catch (error) {
    next(error);
  }
}
