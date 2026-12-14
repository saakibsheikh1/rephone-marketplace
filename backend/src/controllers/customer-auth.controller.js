import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import {
  GetCommand,
  PutCommand,
  UpdateCommand
} from "@aws-sdk/lib-dynamodb";

import { docClient, tables } from "../config/dynamodb.js";

const passwordSchema = z.string()
  .min(12)
  .refine(value => Buffer.byteLength(value, "utf8") <= 72);

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().regex(/^[0-9]{10}$/),
  password: passwordSchema
}).strict();

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: passwordSchema
}).strict();

function publicUser(user) {
  return {
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role
  };
}

function createToken(user) {
  return jwt.sign(
    {
      email: user.email,
      role: "customer"
    },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "1h",
      issuer: "rephone-api",
      audience: "rephone-customer",
      subject: user.email
    }
  );
}

export async function registerCustomer(req, res, next) {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Valid name, email, phone and password required. Password must contain at least 12 characters."
      });
    }

    const { name, email, phone, password } = validation.data;

    const user = {
      name,
      email: email.toLowerCase(),
      phone,
      passwordHash: await bcrypt.hash(password, 12),
      role: "customer",
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString()
    };

    try {
      await docClient.send(
        new PutCommand({
          TableName: tables.users,
          Item: user,
          ConditionExpression: "attribute_not_exists(email)"
        }),
        { abortSignal: AbortSignal.timeout(10000) }
      );
    } catch (error) {
      if (error.name === "ConditionalCheckFailedException") {
        return res.status(409).json({
          success: false,
          message: "Unable to register with this email"
        });
      }

      throw error;
    }

    res.status(201).json({
      success: true,
      message: "Customer account created",
      token: createToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function loginCustomer(req, res, next) {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Valid email and password required"
      });
    }

    const { email, password } = validation.data;

    const result = await docClient.send(
      new GetCommand({
        TableName: tables.users,
        Key: { email: email.toLowerCase() },
        ConsistentRead: true
      }),
      { abortSignal: AbortSignal.timeout(10000) }
    );

    const user = result.Item;

    if (!user || user.role !== "customer" ||
        !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const lastLoginAt = new Date().toISOString();

    await docClient.send(
      new UpdateCommand({
        TableName: tables.users,
        Key: { email: user.email },
        UpdateExpression: "SET lastLoginAt = :now",
        ConditionExpression:
          "attribute_exists(email) AND #role = :role",
        ExpressionAttributeNames: {
          "#role": "role"
        },
        ExpressionAttributeValues: {
          ":now": lastLoginAt,
          ":role": "customer"
        }
      }),
      { abortSignal: AbortSignal.timeout(10000) }
    );

    res.json({
      success: true,
      token: createToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function getCustomerProfile(req, res, next) {
  try {
    const result = await docClient.send(
      new GetCommand({
        TableName: tables.users,
        Key: { email: req.user.sub },
        ConsistentRead: true
      }),
      { abortSignal: AbortSignal.timeout(10000) }
    );

    if (!result.Item || result.Item.role !== "customer") {
      return res.status(404).json({
        success: false,
        message: "Customer account not found"
      });
    }

    res.json({
      success: true,
      user: publicUser(result.Item)
    });
  } catch (error) {
    next(error);
  }
}

