import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import dotenv from "dotenv";

dotenv.config();

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const dataDirectory = resolve(scriptDirectory, "../../.local-data/mongodb");

async function runLocalMongo() {
  await mkdir(dataDirectory, { recursive: true });

  const configuredPort = process.env.MONGO_LOCAL_PORT?.trim() || "27017";
  const port = Number(configuredPort);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("MONGO_LOCAL_PORT must be a valid TCP port.");
  }

  const command = process.platform === "win32" ? "mongod.exe" : "mongod";
  const mongo = spawn(
    command,
    [
      "--dbpath",
      dataDirectory,
      "--bind_ip",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    { stdio: "inherit" }
  );

  mongo.on("error", (error) => {
    console.error(
      "Could not start local MongoDB. Ensure mongod is installed and available on PATH.",
      error.message
    );
    process.exitCode = 1;
  });

  mongo.on("exit", (code, signal) => {
    process.exitCode = code ?? (signal === "SIGINT" ? 0 : 1);
  });
}

runLocalMongo().catch((error) => {
  console.error("Could not start local MongoDB:", error.message);
  process.exitCode = 1;
});
