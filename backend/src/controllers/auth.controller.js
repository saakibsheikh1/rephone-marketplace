import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { GetCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, tables } from "../config/dynamodb.js";

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(12).refine(
    value => Buffer.byteLength(value, "utf8") <= 72
  )
});

export async function login(req, res, next) {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Valid email and password required"
      });
    }

    const email = validation.data.email.toLowerCase();
    const password = validation.data.password;

    const result = await docClient.send(
      new GetCommand({
        TableName: tables.users,
        Key: { email }
      }),
      {
        abortSignal: AbortSignal.timeout(10000)
      }
    );

    const user = result.Item;

    if (!user || user.role !== "admin") {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const validPassword = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "1h",
        issuer: "rephone-api",
        audience: "rephone-admin",
        subject: user.email
      }
    );

    res.json({
      success: true,
      token,
      user: {
        email: user.email,
        name: user.name,
        role: user.role
      }
    });

  } catch (error) {
    next(error);
  }
}

export function getProfile(req, res) {
  res.json({
    success: true,
    user: {
      email: req.user.email,
      role: req.user.role
    }
  });
}
