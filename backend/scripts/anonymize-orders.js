import "dotenv/config";
import {
  ScanCommand,
  UpdateCommand
} from "@aws-sdk/lib-dynamodb";

import {
  docClient,
  tables
} from "../src/config/dynamodb.js";

try {
  if (
    process.env.DYNAMODB_ENDPOINT !==
    "http://127.0.0.1:8000"
  ) {
    throw new Error("Only local database updates are allowed");
  }

  let lastKey;
  let count = 0;

  do {
    const result = await docClient.send(
      new ScanCommand({
        TableName: tables.orders,
        ProjectionExpression: "orderId",
        ExclusiveStartKey: lastKey
      })
    );

    for (const order of result.Items || []) {
      await docClient.send(
        new UpdateCommand({
          TableName: tables.orders,
          Key: {
            orderId: order.orderId
          },
          UpdateExpression: "SET #customer = :customer",
          ConditionExpression: "attribute_exists(orderId)",
          ExpressionAttributeNames: {
            "#customer": "customer"
          },
          ExpressionAttributeValues: {
            ":customer": {
              name: "Demo Customer",
              email: "customer@example.com",
              phone: "0000000000",
              address: "Demo Address",
              city: "Demo City",
              state: "Maharashtra",
              pincode: "000000"
            }
          }
        })
      );

      count++;
    }

    lastKey = result.LastEvaluatedKey;

  } while (lastKey);

  console.log(`Successfully anonymized ${count} orders`);

} finally {
  docClient.destroy();
}
