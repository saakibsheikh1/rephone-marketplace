import "dotenv/config";

import {
  CreateTableCommand,
  ListTablesCommand,
  waitUntilTableExists
} from "@aws-sdk/client-dynamodb";

import {
  dynamodb,
  tables
} from "../src/config/dynamodb.js";

const definitions = [
  {
    name: tables.products,
    key: "id"
  },
  {
    name: tables.orders,
    key: "orderId"
  },
  {
    name: tables.users,
    key: "email"
  }
];

async function createTables() {
  if (!process.env.DYNAMODB_ENDPOINT) {
    throw new Error(
      "Local database endpoint required for this script"
    );
  }

  const existing = await dynamodb.send(
    new ListTablesCommand({})
  );

  for (const table of definitions) {
    if (existing.TableNames?.includes(table.name)) {
      console.log(`EXISTS: ${table.name}`);
      continue;
    }

    await dynamodb.send(
      new CreateTableCommand({
        TableName: table.name,

        AttributeDefinitions: [
          {
            AttributeName: table.key,
            AttributeType: "S"
          }
        ],

        KeySchema: [
          {
            AttributeName: table.key,
            KeyType: "HASH"
          }
        ],

        BillingMode: "PAY_PER_REQUEST"
      })
    );

    await waitUntilTableExists(
      {
        client: dynamodb,
        maxWaitTime: 60
      },
      {
        TableName: table.name
      }
    );

    console.log(`CREATED: ${table.name}`);
  }

  const result = await dynamodb.send(
    new ListTablesCommand({})
  );

  console.log("\nAvailable tables:");
  console.log(result.TableNames);
}

createTables().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
