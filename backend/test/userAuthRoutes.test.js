import assert from "node:assert/strict";
import { once } from "node:events";
import cookieParser from "cookie-parser";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import test from "node:test";

import "dotenv/config";

import connectDB from "../src/config/db.js";
import userRoutes from "../src/routes/userRoutes.js";

test("reader auth routes handle registration, duplicate, auth, profile, and logout", async () => {
  await connectDB();

  const app = express();
  app.use(cookieParser());
  app.use(express.json());
  app.use("/api/users", userRoutes);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  const address = server.address();
  const base = `http://127.0.0.1:${address.port}/api/users`;
  const email = `reader-test-${Date.now()}@example.com`;
  const password = "StrongPass123!";
  let cookie = "";

  try {
    const regRes = await fetch(`${base}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({ name: "Test Reader", email, password }),
    });
    const regBody = await regRes.json();
    assert.equal(regRes.status, 201);
    assert.equal(regBody.success, true);
    assert.equal(regBody.user.email, email);
    assert.ok(!("passwordHash" in regBody.user));

    cookie = regRes.headers.get("set-cookie")?.split(";")[0] || "";

    const dupRes = await fetch(`${base}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({ name: "Test Reader", email, password }),
    });
    assert.equal(dupRes.status, 409);

    const meRes = await fetch(`${base}/me`, {
      headers: { Cookie: cookie },
    });
    const meBody = await meRes.json();
    assert.equal(meRes.status, 200);
    assert.equal(meBody.user.email, email);

    const updRes = await fetch(`${base}/me`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Origin: "http://localhost:5173",
        Cookie: cookie,
      },
      body: JSON.stringify({ name: "Updated Reader" }),
    });
    const updBody = await updRes.json();
    assert.equal(updRes.status, 200);
    assert.equal(updBody.user.name, "Updated Reader");

    const badLogin = await fetch(`${base}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({ email, password: "wrong" }),
    });
    assert.equal(badLogin.status, 401);

    const noAuth = await fetch(`${base}/me`);
    assert.equal(noAuth.status, 401);

    const logoutRes = await fetch(`${base}/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173", Cookie: cookie },
    });
    assert.equal(logoutRes.status, 200);

    const meAfter = await fetch(`${base}/me`);
    assert.equal(meAfter.status, 401);
  } finally {
    await mongoose.model("User").deleteMany({ email });
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    await mongoose.disconnect();
  }
});

test("reader routes reject missing origin on state-changing requests", async () => {
  await connectDB();

  const app = express();
  app.use(cookieParser());
  app.use(express.json());
  app.use("/api/users", userRoutes);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  const address = server.address();
  const base = `http://127.0.0.1:${address.port}/api/users`;

  try {
    const res = await fetch(`${base}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "No Origin",
        email: `no-origin-${Date.now()}@example.com`,
        password: "StrongPass123!",
      }),
    });

    assert.equal(res.status, 403);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    await mongoose.disconnect();
  }
});

test("reader middleware ignores admin cookies", async () => {
  await connectDB();

  const app = express();
  app.use(cookieParser());
  app.use(express.json());
  app.use("/api/users", userRoutes);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  const address = server.address();
  const base = `http://127.0.0.1:${address.port}/api/users`;

  const secret = process.env.JWT_SECRET;
  const token = jwt.sign({ sub: "000000000000000000000000" }, secret, {
    expiresIn: "1h",
    algorithm: "HS256",
  });

  try {
    const res = await fetch(`${base}/me`, {
      headers: { Cookie: `admin_token=${token}` },
    });
    assert.equal(res.status, 401);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    await mongoose.disconnect();
  }
});
