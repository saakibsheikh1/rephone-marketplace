import "dotenv/config";
import bcrypt from "bcryptjs";
import { UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, tables } from "../src/config/dynamodb.js";

try {
  if (process.env.DYNAMODB_ENDPOINT !== "http://127.0.0.1:8000") {
    throw new Error("Only local database updates are allowed");
  }

  const password = process.env.NEW_ADMIN_PASSWORD;

  if (!password || password.length < 16 ||
      Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Password must be at least 16 characters and at most 72 bytes");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await docClient.send(new UpdateCommand({
    TableName: tables.users,
    Key: { email: "admin@rephone.local" },
    UpdateExpression: "SET passwordHash = :hash",
    ConditionExpression: "attribute_exists(email)",
    ExpressionAttributeValues: {
      ":hash": passwordHash
    }
  }));

  console.log("Admin password updated successfully");
} finally {
  docClient.destroy();
}
