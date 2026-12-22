import "dotenv/config";
import { config } from "./config.js";
import { createApp } from "./app.js";

try {
  createApp({ serveStatic: true }).listen(config.port, "0.0.0.0", () => {
    console.log(`API listening on port ${config.port}`);
  });
} catch (error) {
  console.error("Failed to start server:", error.message);
  process.exitCode = 1;
}
