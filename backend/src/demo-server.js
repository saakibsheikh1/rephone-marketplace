import "dotenv/config";
import express from "express";
import helmet from "helmet";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { rateLimit } from "express-rate-limit";
import api from "./app.js";

const server = express();

const directory = path.dirname(fileURLToPath(import.meta.url));
const frontend = path.resolve(directory, "../../frontend/dist");

const username = process.env.DEMO_USERNAME;
const password = process.env.DEMO_PASSWORD;

if (!username || !password || password.length < 24) {
  throw new Error("Secure demo credentials are required");
}

server.disable("x-powered-by");

server.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      fontSrc: ["'self'", "data:"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      formAction: ["'self'"],
      upgradeInsecureRequests: null
    }
  },
  strictTransportSecurity: false
}));

server.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  next();
});

const sessions = new Map();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true
});

function equal(a, b) {
  const x = crypto.createHash("sha256").update(a).digest();
  const y = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(x, y);
}

function getSession(req) {
  const cookie = (req.headers.cookie || "")
    .split(";")
    .map(value => value.trim())
    .find(value => value.startsWith("rephone_demo="));

  const token = cookie?.slice("rephone_demo=".length);
  const expires = sessions.get(token);

  if (!expires || expires < Date.now()) {
    if (token) sessions.delete(token);
    return false;
  }

  return true;
}

server.get("/demo-access", (req, res) => {
  res.type("html").send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>RePhone - Private Demo</title>
      <style>
        body {
          margin: 0;
          min-height: 100vh;
          display: grid;
          place-items: center;
          background: #f3f6f8;
          font-family: Arial, sans-serif;
          color: #111827;
        }
        main {
          width: min(360px, 80vw);
          background: white;
          padding: 32px;
          border-radius: 16px;
          box-shadow: 0 12px 40px #00000012;
        }
        h1 { color: #059669; }
        input, button {
          box-sizing: border-box;
          width: 100%;
          padding: 13px;
          margin: 8px 0 16px;
          border-radius: 8px;
          border: 1px solid #d1d5db;
        }
        button {
          background: #059669;
          color: white;
          font-weight: bold;
          border: 0;
          cursor: pointer;
        }
        p { line-height: 1.5; color: #64748b; }
      </style>
    </head>
    <body>
      <main>
        <h1>RePhone</h1>
        <h2>Private Project Demo</h2>
        <p>Authorized project evaluation only.
        No real payments. Use fictional customer information.</p>
        <form method="POST" action="/demo-access">
          <label for="username">Demo username</label>
          <input id="username" name="username"
            autocomplete="username" required>
          <label for="password">Demo password</label>
          <input id="password" name="password"
            type="password" autocomplete="current-password" required>
          <button type="submit">Open RePhone</button>
        </form>
      </main>
    </body>
    </html>
  `);
});

server.post(
  "/demo-access",
  loginLimiter,
  express.urlencoded({ extended: false, limit: "4kb" }),
  (req, res) => {
    const user = String(req.body.username || "");
    const pass = String(req.body.password || "");

    if (!equal(user, username) || !equal(pass, password)) {
      return res.status(401).send("Invalid demo credentials.");
    }

    for (const [key, expiry] of sessions) {
      if (expiry < Date.now()) sessions.delete(key);
    }

    const token = crypto.randomBytes(32).toString("hex");

    sessions.set(token, Date.now() + 8 * 60 * 60 * 1000);

    res.cookie("rephone_demo", token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 8 * 60 * 60 * 1000,
      path: "/"
    });

    res.redirect(303, "/");
  }
);

// Protect the complete application
server.use((req, res, next) => {
  if (getSession(req)) return next();

  if (req.path.startsWith("/api/")) {
    return res.status(401).json({
      success: false,
      message: "Demo access authentication required"
    });
  }

  res.redirect(303, "/demo-access");
});

// Block hidden files
server.use((req, res, next) => {
  try {
    const pathname = decodeURIComponent(req.path);

    if (pathname.split(/[\\/]/).some(s => s.startsWith("."))) {
      return res.sendStatus(404);
    }

    next();
  } catch {
    res.sendStatus(400);
  }
});

// Existing backend with admin JWT authentication
server.use("/api", (req, res, next) => {
  req.url = "/api" + req.url;
  api(req, res, next);
});

server.get("/health", api);

server.use(express.static(frontend, {
  dotfiles: "deny",
  index: "index.html",
  cacheControl: false
}));

server.use(["/images", "/assets"], (req, res) => {
  res.sendStatus(404);
});

server.get(/.*/, (req, res) => {
  if (path.extname(req.path)) return res.sendStatus(404);

  res.sendFile(path.join(frontend, "index.html"));
});

server.listen(8082, "127.0.0.1", () => {
  console.log("====================================");
  console.log("RePhone Protected Full Demo");
  console.log("Demo authentication: ENABLED");
  console.log("Admin authentication: ENABLED");
  console.log("Full application access: ENABLED");
  console.log("Server: http://127.0.0.1:8082");
  console.log("====================================");
});
