import "dotenv/config";
import cors from "cors";
import express from "express";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { assertAuthEnv, config } from "./config.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFoundApi } from "./middleware/notFound.js";
import { apiRouter } from "./routes/api.js";

const dist = fileURLToPath(new URL("../../dist/", import.meta.url));

export function createApp({ serveStatic = false } = {}) {
  assertAuthEnv();
  const app = express();
  app.disable("x-powered-by");
  app.use(cors({
    origin: config.clientOrigin,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 200,
  }));
  app.use(express.json({ limit: "1mb" }));
  app.use("/api", apiRouter);
  app.use("/api", notFoundApi);
  if (serveStatic) {
    app.use(express.static(dist));
    app.get("*", (_req, res) => res.sendFile(resolve(dist, "index.html")));
  }
  app.use(errorHandler);
  return app;
}
