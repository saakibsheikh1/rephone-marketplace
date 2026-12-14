import { randomUUID } from "node:crypto";

import {
  ScanCommand,
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand
} from "@aws-sdk/lib-dynamodb";

import { docClient, tables } from "../config/dynamodb.js";

export async function getAllProducts() {
  const products = [];
  let lastKey;

  do {
    const result = await docClient.send(
      new ScanCommand({
        TableName: tables.products,
        ExclusiveStartKey: lastKey
      }),
      {
        abortSignal: AbortSignal.timeout(10000)
      }
    );

    products.push(...(result.Items || []));
    lastKey = result.LastEvaluatedKey;

  } while (lastKey);

  return products.sort((a, b) =>
    a.id.localeCompare(b.id, undefined, { numeric: true })
  );
}

export async function getProductById(id) {
  const result = await docClient.send(
    new GetCommand({
      TableName: tables.products,
      Key: { id: String(id) }
    }),
    {
      abortSignal: AbortSignal.timeout(10000)
    }
  );

  return result.Item || null;
}

export async function createProduct(data) {
  const now = new Date().toISOString();

  const product = {
    ...data,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now
  };

  await docClient.send(
    new PutCommand({
      TableName: tables.products,
      Item: product,
      ConditionExpression: "attribute_not_exists(id)"
    }),
    {
      abortSignal: AbortSignal.timeout(10000)
    }
  );

  return product;
}

export async function updateProduct(id, data) {
  const updates = {
    ...data,
    updatedAt: new Date().toISOString()
  };

  const names = {};
  const values = {};
  const expressions = [];

  Object.entries(updates).forEach(([key, value], index) => {
    names[`#field${index}`] = key;
    values[`:value${index}`] = value;

    expressions.push(`#field${index} = :value${index}`);
  });

  try {
    const result = await docClient.send(
      new UpdateCommand({
        TableName: tables.products,
        Key: { id: String(id) },
        UpdateExpression: `SET ${expressions.join(", ")}`,
        ExpressionAttributeNames: names,
        ExpressionAttributeValues: values,
        ConditionExpression: "attribute_exists(id)",
        ReturnValues: "ALL_NEW"
      }),
      {
        abortSignal: AbortSignal.timeout(10000)
      }
    );

    return result.Attributes;

  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      return null;
    }

    throw error;
  }
}

export async function deleteProduct(id) {
  try {
    await docClient.send(
      new DeleteCommand({
        TableName: tables.products,
        Key: { id: String(id) },
        ConditionExpression: "attribute_exists(id)"
      }),
      {
        abortSignal: AbortSignal.timeout(10000)
      }
    );

    return true;

  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      return false;
    }

    throw error;
  }
}
