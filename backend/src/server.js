import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { connectDatabase } from "./config/database.js";
import challengeRoutes from "./routes/challengeRoutes.js";
import skillRoutes from "./routes/skillRoutes.js";
import reputationRoutes from "./routes/reputationRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const app = express();

function resolveCorsOrigin(origin, callback) {
  if (!origin) {
    callback(null, true);
    return;
  }

  const configuredOrigins = process.env.CORS_ORIGIN?.split(",").map((value) => value.trim()) || [];
  const isConfigured = configuredOrigins.includes(origin);
  const isLocalhostOrigin = /^http:\/\/localhost:\d+$/.test(origin);

  if (configuredOrigins.length === 0 || isConfigured || isLocalhostOrigin) {
    callback(null, true);
    return;
  }

  callback(new Error(`CORS blocked for origin: ${origin}`));
}

app.use(
  cors({
    origin: resolveCorsOrigin
  })
);
app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use("/api/challenges", challengeRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/reputation", reputationRoutes);

const port = process.env.PORT || 5000;

connectDatabase()
  .then((databaseConnected) => {
    const server = app.listen(port, () => {
      console.log(
        `Backend listening on port ${port} (${databaseConnected ? "mongo" : "in-memory"} mode)`
      );
    });

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(
          `Port ${port} is already in use. Stop the existing backend process or change PORT in backend/.env before retrying.`
        );
        process.exit(1);
      }

      console.error("Failed to start backend:", error.message);
      process.exit(1);
    });
  })
  .catch((error) => {
    console.error("Failed to start backend:", error.message);
    process.exit(1);
  });
