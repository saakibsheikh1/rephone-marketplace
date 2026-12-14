import { randomUUID } from "node:crypto";
import {
  GetCommand,
  ScanCommand,
  TransactWriteCommand
} from "@aws-sdk/lib-dynamodb";

import { docClient, tables } from "../config/dynamodb.js";

function fail(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

export async function createOrder(data, customerEmail) {
  const quantities = new Map();

  for (const item of data.items) {
    quantities.set(
      item.id,
      (quantities.get(item.id) || 0) + item.quantity
    );
  }

  const items = [];
  const transaction = [];
  let total = 0;
  const now = new Date().toISOString();

  for (const [id, quantity] of quantities) {
    const result = await docClient.send(
      new GetCommand({
        TableName: tables.products,
        Key: { id },
        ConsistentRead: true
      }),
      { abortSignal: AbortSignal.timeout(10000) }
    );

    const product = result.Item;

    if (!product) {
      fail("Product not found", 404);
    }

    if (product.stock < quantity) {
      fail(`Insufficient stock for ${product.name}`, 409);
    }

    const subtotal = product.price * quantity;

    items.push({
      id,
      name: product.name,
      price: product.price,
      quantity,
      subtotal
    });

    total += subtotal;

    transaction.push({
      Update: {
        TableName: tables.products,
        Key: { id },
        UpdateExpression:
          "SET #stock = #stock - :quantity, updatedAt = :now",
        ConditionExpression:
          "attribute_exists(id) AND #stock >= :quantity AND #price = :price",
        ExpressionAttributeNames: {
          "#stock": "stock",
          "#price": "price"
        },
        ExpressionAttributeValues: {
          ":quantity": quantity,
          ":price": product.price,
          ":now": now
        }
      }
    });
  }

  const order = {
    orderId: `RP-${randomUUID()}`,
    customerEmail,
    customer: { ...data.customer, email: customerEmail },
    items,
    total,
    status: "Confirmed",
    paymentMethod: "Demo Cash on Delivery",
    createdAt: now
  };

  transaction.push({
    Put: {
      TableName: tables.orders,
      Item: order,
      ConditionExpression: "attribute_not_exists(orderId)"
    }
  });

  try {
    await docClient.send(
      new TransactWriteCommand({
        TransactItems: transaction
      }),
      { abortSignal: AbortSignal.timeout(15000) }
    );
  } catch (error) {
    if (error.name === "TransactionCanceledException") {
      fail("Inventory changed. Refresh your cart and retry.", 409);
    }

    throw error;
  }

  return order;
}

export async function getAllOrders() {
  const orders = [];
  let lastKey;

  do {
    const result = await docClient.send(
      new ScanCommand({
        TableName: tables.orders,
        ExclusiveStartKey: lastKey
      }),
      { abortSignal: AbortSignal.timeout(10000) }
    );

    orders.push(...(result.Items || []));
    lastKey = result.LastEvaluatedKey;

  } while (lastKey);

  return orders.sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}


export async function getCustomerOrders(email) {
  const orders = [];
  let lastKey;

  do {
    const result = await docClient.send(
      new ScanCommand({
        TableName: tables.orders,
        FilterExpression: "customerEmail = :email",
        ExpressionAttributeValues: {
          ":email": email
        },
        ExclusiveStartKey: lastKey
      }),
      { abortSignal: AbortSignal.timeout(10000) }
    );

    orders.push(...(result.Items || []));
    lastKey = result.LastEvaluatedKey;

  } while (lastKey);

  return orders.sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}
