import "dotenv/config";
import cors from "cors";
import express from "express";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { assertAuthEnv, config } from "./config.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFoundApi } from "./middleware/notFound.js";
import { apiRouter } from "./routes/api.js";
import { SITE_CSP, PUBLIC_ORIGIN, PRIVATE_CACHE, isAdminPath } from "./utils/siteHeaders.js";
import { sendAdminDocument } from "./utils/adminDocument.js";
import { sendContentSitemap } from "./routes/seoRoutes.js";

const dist = fileURLToPath(new URL("../../dist/", import.meta.url));

export function createApp({ serveStatic = false } = {}) {
  assertAuthEnv();
  const app = express();
  app.disable("x-powered-by");
  app.use((req,res,next)=>{res.set("X-Content-Type-Options","nosniff");res.set("X-Frame-Options","DENY");res.set("Referrer-Policy","strict-origin-when-cross-origin");res.set("Permissions-Policy","camera=(), microphone=(), geolocation=()");res.set("Content-Security-Policy", SITE_CSP);if(req.path.startsWith("/api/"))res.set("Cache-Control","no-store");else if(serveStatic){res.set("Access-Control-Allow-Origin", PUBLIC_ORIGIN);if(isAdminPath(req.path))res.set("Cache-Control",PRIVATE_CACHE);}next();});
  app.use("/api", cors({
    origin: config.clientOrigin,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "X-Aksh-Request", "X-CSRF-Token"],
    optionsSuccessStatus: 200,
  }));
  app.use(express.json({ limit: "1mb" }));
  app.use("/api", apiRouter);
  app.use("/api", notFoundApi);
  if (serveStatic) {
    app.get(["/admin", "/admin.html", "/admin/*"], sendAdminDocument);
    app.get("/sitemap-content.xml", sendContentSitemap);
    app.get("/home", (_req,res)=>res.redirect(308,"/"));
    app.get("/terms", (_req,res)=>res.redirect(308,"/terms-and-conditions"));
    app.get("/careers", (_req,res)=>res.redirect(308,"/career"));
    // The prerendered /services and /blogs pages also have child directories.
    // Serve their HTML before express.static can redirect to a directory URL.
    app.get(["/services","/blogs"], (req,res)=>res.sendFile(resolve(dist,req.path.replace(/^\/|\/$/g,"")+".html")));
    app.use(express.static(dist,{extensions:["html"]}));
    app.get(["/blogs/:id","/career/:id","/services/catalog/:id"], (_req,res)=>res.sendFile(resolve(dist,"app-shell.html")));
    app.get("*", (_req,res)=>res.status(404).sendFile(resolve(dist,"404.html")));
  }
  app.use(errorHandler);
  return app;
}
