import "dotenv/config";
import bcrypt from "bcryptjs";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, tables } from "../src/config/dynamodb.js";

async function seedAdmin() {
  if (process.env.DYNAMODB_ENDPOINT !== "http://127.0.0.1:8000") {
    throw new Error("This script requires DynamoDB Local");
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password || password.length < 12 ||
      Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Admin email and password of 12 or more characters, maximum 72 bytes, required");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    await docClient.send(
      new PutCommand({
        TableName: tables.users,
        Item: {
          email,
          name: "RePhone Administrator",
          passwordHash,
          role: "admin",
          createdAt: new Date().toISOString()
        },
        ConditionExpression: "attribute_not_exists(email)"
      }),
      {
        abortSignal: AbortSignal.timeout(10000)
      }
    );

    console.log("Admin account created successfully");
    console.log(`Email: ${email}`);
    console.log("Role: admin");

  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      console.log("Admin account already exists");
    } else {
      throw error;
    }
  }
}

seedAdmin()
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => docClient.destroy());
