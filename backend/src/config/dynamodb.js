import "dotenv/config";

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const endpoint = process.env.DYNAMODB_ENDPOINT;

const config = {
  region: process.env.AWS_REGION || "ap-southeast-2"
};

if (endpoint) {
  config.endpoint = endpoint;

  config.credentials = {
    accessKeyId: "local",
    secretAccessKey: "local"
  };
}

export const dynamodb = new DynamoDBClient(config);

export const docClient = DynamoDBDocumentClient.from(
  dynamodb,
  {
    marshallOptions: {
      removeUndefinedValues: true
    }
  }
);

export const tables = {
  products: process.env.PRODUCTS_TABLE || "rephone-products",
  orders: process.env.ORDERS_TABLE || "rephone-orders",
  users: process.env.USERS_TABLE || "rephone-users"
};
