import "dotenv/config";

import {
  PutCommand,
  ScanCommand
} from "@aws-sdk/lib-dynamodb";

import {
  docClient,
  tables
} from "../src/config/dynamodb.js";

import {
  products
} from "../../frontend/src/data/products.js";

async function seedProducts() {
  if (process.env.DYNAMODB_ENDPOINT !== "http://127.0.0.1:8000") {
    throw new Error("This script requires DynamoDB Local");
  }

  console.log(`Seeding ${products.length} smartphones...`);

  let inserted = 0;
  let skipped = 0;

  for (const product of products) {
    const now = new Date().toISOString();

    const item = {
      ...product,
      id: String(product.id),
      createdAt: now,
      updatedAt: now
    };

    try {
      await docClient.send(
        new PutCommand({
          TableName: tables.products,
          Item: item,
          ConditionExpression: "attribute_not_exists(id)"
        }),
        {
          abortSignal: AbortSignal.timeout(10000)
        }
      );

      inserted++;
      console.log(`INSERTED: ${product.name}`);

    } catch (error) {
      if (error.name === "ConditionalCheckFailedException") {
        skipped++;
        console.log(`EXISTS: ${product.name}`);
      } else {
        throw error;
      }
    }
  }

  const result = await docClient.send(
    new ScanCommand({
      TableName: tables.products,
      Select: "COUNT"
    }),
    {
      abortSignal: AbortSignal.timeout(10000)
    }
  );

  console.log("\nDatabase seeding completed");
  console.log(`Inserted: ${inserted}`);
  console.log(`Skipped: ${skipped}`);
  console.log(`Products in database: ${result.Count}`);
}

seedProducts()
  .catch(error => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(() => docClient.destroy());
