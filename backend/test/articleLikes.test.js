import assert from "node:assert/strict";
import { once } from "node:events";
import cookieParser from "cookie-parser";
import express from "express";
import mongoose from "mongoose";
import test from "node:test";

import "dotenv/config";

import connectDB from "../src/config/db.js";
import Article from "../src/models/Article.js";
import User from "../src/models/User.js";
import Like from "../src/models/Like.js";
import articleRoutes from "../src/routes/articleRoutes.js";
import userRoutes from "../src/routes/userRoutes.js";

async function makePublishedArticle() {
  const article = await Article.create({
    title: `Like Test ${Date.now()}`,
    slug: `like-test-${Date.now()}`,
    excerpt: "excerpt",
    content: { type: "doc", content: [] },
    category: new mongoose.Types.ObjectId(),
    status: "published",
    publishedAt: new Date(),
    createdBy: new mongoose.Types.ObjectId(),
  });
  return article;
}

async function registerReader(base, label) {
  const email = `${label}-${Date.now()}@example.com`;
  const res = await fetch(`${base}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
    body: JSON.stringify({ name: label, email, password: "StrongPass123!" }),
  });
  const body = await res.json();
  const cookie = res.headers.get("set-cookie")?.split(";")[0] || "";
  return { email, cookie, user: body.user };
}

test("article likes: two users, duplicate prevention, unlike, unauth, invalid id, draft restriction", async () => {
  await connectDB();

  const article = await makePublishedArticle();
  const draft = await Article.create({
    title: `Draft ${Date.now()}`,
    slug: `draft-${Date.now()}`,
    excerpt: "excerpt",
    content: { type: "doc", content: [] },
    status: "draft",
    createdBy: new mongoose.Types.ObjectId(),
  });

  const app = express();
  app.use(cookieParser());
  app.use(express.json());
  app.use("/api/articles", articleRoutes);
  app.use("/api/users", userRoutes);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  const address = server.address();
  const base = `http://127.0.0.1:${address.port}/api`;

  try {
    const { cookie: c1 } = await registerReader(`${base}/users`, "reader1");
    const { cookie: c2 } = await registerReader(`${base}/users`, "reader2");

    // unauthenticated like -> 401
    const unauth = await fetch(`${base}/articles/${article._id}/like`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
    });
    assert.equal(unauth.status, 401);

    // user1 likes
    const l1 = await fetch(`${base}/articles/${article._id}/like`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173", Cookie: c1 },
    });
    const l1Body = await l1.json();
    assert.equal(l1.status, 200);
    assert.equal(l1Body.liked, true);
    assert.equal(l1Body.likes, 1);

    // user2 likes -> count 2
    const l2 = await fetch(`${base}/articles/${article._id}/like`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173", Cookie: c2 },
    });
    const l2Body = await l2.json();
    assert.equal(l2.status, 200);
    assert.equal(l2Body.likes, 2);

    // duplicate like by user1 -> still 2
    const dup = await fetch(`${base}/articles/${article._id}/like`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173", Cookie: c1 },
    });
    const dupBody = await dup.json();
    assert.equal(dup.status, 200);
    assert.equal(dupBody.likes, 2);

    // unlike by user1 -> 1
    const un = await fetch(`${base}/articles/${article._id}/like`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173", Cookie: c1 },
    });
    const unBody = await un.json();
    assert.equal(un.status, 200);
    assert.equal(unBody.liked, false);
    assert.equal(unBody.likes, 1);

    // GET likes as user2 -> liked true, count 1
    const get = await fetch(`${base}/articles/${article._id}/likes`, {
      headers: { Cookie: c2 },
    });
    const getBody = await get.json();
    assert.equal(get.status, 200);
    assert.equal(getBody.liked, true);
    assert.equal(getBody.likes, 1);

    // invalid id -> 400
    const inv = await fetch(`${base}/articles/not-an-id/likes`);
    assert.equal(inv.status, 400);

    // draft article -> 400
    const draftLike = await fetch(`${base}/articles/${draft._id}/like`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173", Cookie: c2 },
    });
    assert.equal(draftLike.status, 400);
  } finally {
    await Like.deleteMany({ article: article._id });
    await Article.deleteMany({ _id: { $in: [article._id, draft._id] } });
    await User.deleteMany({ email: /@example.com$/ });
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    await mongoose.disconnect();
  }
});
