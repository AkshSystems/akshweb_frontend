import "dotenv/config";
import cors from "cors";
import express from "express";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { assertAuthEnv, config } from "./config.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFoundApi } from "./middleware/notFound.js";
import { apiRouter } from "./routes/api.js";
import { sendContentSitemap } from "./routes/seoRoutes.js";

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
    app.get("/sitemap-content.xml", sendContentSitemap);
    app.get("/home", (_req,res)=>res.redirect(308,"/"));
    app.get("/terms", (_req,res)=>res.redirect(308,"/terms-and-conditions"));
    app.get("/careers", (_req,res)=>res.redirect(308,"/career"));
    app.use(express.static(dist,{extensions:["html"]}));
    app.get(["/blogs/:id","/career/:id","/services/catalog/:id"], (_req,res)=>res.sendFile(resolve(dist,"app-shell.html")));
    app.get("*", (_req,res)=>res.status(404).sendFile(resolve(dist,"404.html")));
  }
  app.use(errorHandler);
  return app;
}
