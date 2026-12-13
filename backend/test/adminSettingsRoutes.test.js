import assert from "node:assert/strict";
import { once } from "node:events";
import cookieParser from "cookie-parser";
import express from "express";
import test from "node:test";

import settingsRoutes from "../src/routes/settingsRoutes.js";

test("admin settings routes reject unauthenticated reads and writes", async () => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-secret-".repeat(6);

  const app = express();
  app.use(cookieParser());
  app.use(express.json());
  app.use("/api/admin/settings", settingsRoutes);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  try {
    const address = server.address();
    const url = `http://127.0.0.1:${address.port}/api/admin/settings`;
    const readResponse = await fetch(url);
    const writeResponse = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Origin: "http://localhost:5173",
      },
      body: JSON.stringify({
        socialLinks: {
          instagram: "",
          x: "",
          linkedin: "",
          email: "",
        },
      }),
    });

    assert.equal(readResponse.status, 401);
    assert.equal(writeResponse.status, 401);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });

    if (previousSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = previousSecret;
    }
  }
});
