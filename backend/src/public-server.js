import "dotenv/config";
import express from "express";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import app from "./app.js";

const directory = path.dirname(fileURLToPath(import.meta.url));
const frontend = path.resolve(directory, "../../frontend/dist");

const server = express();

server.disable("x-powered-by");

// Security headers for frontend and backend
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
      frameSrc: ["'none'"],
      frameAncestors: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      upgradeInsecureRequests: null
    }
  },
  strictTransportSecurity: false
}));

server.use((req, res, next) => {
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );

  next();
});

// Backend API
server.use("/api", (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  req.url = "/api" + req.url;
  app(req, res, next);
});

// Health endpoint
server.get("/health", app);

// Serve compiled React frontend
// Block hidden files and directories
server.use((req, res, next) => {
  let requestPath;

  try {
    requestPath = decodeURIComponent(req.path);
  } catch {
    return res.sendStatus(400);
  }

  const segments = requestPath.split(/[\\/]/);

  if (segments.some(segment => segment.startsWith("."))) {
    return res.sendStatus(404);
  }

  next();
});

server.use(express.static(frontend, {
  dotfiles: "deny",
  index: "index.html"
}));

// Missing static assets must return 404
server.use(["/images", "/assets"], (req, res) => {
  res.status(404).json({
    success: false,
    message: "Static file not found"
  });
});

// React Router fallback
server.get(/.*/, (req, res) => {
  if (path.extname(req.path)) {
    return res.sendStatus(404);
  }

  res.sendFile(path.join(frontend, "index.html"));
});

server.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found"
  });
});

server.listen(8080, "127.0.0.1", () => {
  console.log("====================================");
  console.log("RePhone Demo Server");
  console.log("Security headers: ENABLED");
  console.log("Content Security Policy: ENABLED");
  console.log("Website: http://127.0.0.1:8080");
  console.log("API: http://127.0.0.1:8080/api/products");
  console.log("====================================");
});

