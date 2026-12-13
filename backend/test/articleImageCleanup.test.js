import assert from "node:assert/strict";
import test from "node:test";
import { v2 as cloudinary } from "cloudinary";

import Article from "../src/models/Article.js";
import ImageAsset from "../src/models/ImageAsset.js";
import SiteSettings from "../src/models/SiteSettings.js";
import {
  deleteArticle,
  updateArticle,
} from "../src/controllers/articleController.js";

const adminId = "64f000000000000000000002";
const articleId = "64f000000000000000000003";
const oldPublicId = "myblogs/articles/old-cover";
const newPublicId = "myblogs/articles/new-cover";
const oldAsset = {
  _id: { toString: () => "64f000000000000000000004" },
  publicId: oldPublicId,
  folder: "articles",
};
const newAsset = {
  _id: { toString: () => "64f000000000000000000005" },
  publicId: newPublicId,
  folder: "articles",
  url: "https://res.cloudinary.com/test/image/upload/new-cover",
};

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

function createQuery(value) {
  return {
    select() {
      return this;
    },
    populate() {
      return this;
    },
    lean: async () => value,
  };
}

function mockCloudinary(t, onDestroy) {
  const originalDestroy = cloudinary.uploader.destroy;
  const originalEnvironment = {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  };

  process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
  process.env.CLOUDINARY_API_KEY = "test-key";
  process.env.CLOUDINARY_API_SECRET = "test-secret";
  cloudinary.uploader.destroy = onDestroy;

  t.after(() => {
    cloudinary.uploader.destroy = originalDestroy;

    if (originalEnvironment.cloudName === undefined) {
      delete process.env.CLOUDINARY_CLOUD_NAME;
    } else {
      process.env.CLOUDINARY_CLOUD_NAME = originalEnvironment.cloudName;
    }

    if (originalEnvironment.apiKey === undefined) {
      delete process.env.CLOUDINARY_API_KEY;
    } else {
      process.env.CLOUDINARY_API_KEY = originalEnvironment.apiKey;
    }

    if (originalEnvironment.apiSecret === undefined) {
      delete process.env.CLOUDINARY_API_SECRET;
    } else {
      process.env.CLOUDINARY_API_SECRET = originalEnvironment.apiSecret;
    }
  });
}

function mockModelMethods(t, overrides) {
  const originals = [];

  for (const override of Object.values(overrides)) {
    originals.push({
      model: override.model,
      method: override.method,
      value: override.model[override.method],
    });
    override.model[override.method] = override.value;
  }

  t.after(() => {
    for (const original of originals) {
      original.model[original.method] = original.value;
    }
  });
}

function createExistingArticle() {
  return {
    _id: articleId,
    status: "draft",
    category: null,
    content: { type: "doc", content: [] },
    coverImage: {
      url: "https://res.cloudinary.com/test/image/upload/old-cover",
      publicId: oldPublicId,
      alt: "Old cover",
    },
  };
}

function imageAssetQuery(filter) {
  return {
    select() {
      return this;
    },
    lean: async () =>
      filter.$or
        ? [newAsset]
        : filter.publicId?.$in?.includes(oldPublicId)
          ? [oldAsset]
          : [],
  };
}

test("replacing an article cover cleans up an unused old Cloudinary asset", async (t) => {
  const destroyed = [];
  let savedUpdates;
  let deletedAsset;

  mockCloudinary(t, async (publicId, options) => {
    destroyed.push({ publicId, options });
    return { result: "ok" };
  });
  mockModelMethods(t, {
    articleFindById: {
      model: Article,
      method: "findById",
      value: async () => createExistingArticle(),
    },
    articleFindByIdAndUpdate: {
      model: Article,
      method: "findByIdAndUpdate",
      value: (id, updates) => {
        savedUpdates = updates;
        return createQuery({ ...createExistingArticle(), ...updates });
      },
    },
    articleExists: {
      model: Article,
      method: "exists",
      value: async () => false,
    },
    imageFind: { model: ImageAsset, method: "find", value: imageAssetQuery },
    imageDeleteOne: {
      model: ImageAsset,
      method: "deleteOne",
      value: async (filter) => {
        deletedAsset = filter;
        return { deletedCount: 1 };
      },
    },
    settingsExists: {
      model: SiteSettings,
      method: "exists",
      value: async () => false,
    },
  });

  const response = createResponse();
  await updateArticle(
    {
      params: { id: articleId },
      admin: { _id: adminId },
      body: {
        coverImage: {
          url: "https://untrusted.example/replacement.jpg",
          publicId: newPublicId,
          alt: "New cover",
        },
      },
    },
    response
  );

  assert.equal(response.statusCode, 200);
  assert.equal(savedUpdates.coverImage.url, newAsset.url);
  assert.deepEqual(destroyed, [
    { publicId: oldPublicId, options: { resource_type: "image", invalidate: true } },
  ]);
  assert.equal(deletedAsset._id.toString(), oldAsset._id.toString());
  assert.deepEqual(response.body.data.imageCleanup.deleted, [
    oldAsset._id.toString(),
  ]);
});

test("replacing an image retains it when another article still references it", async (t) => {
  let destroyed = false;
  let deletedAsset = false;

  mockCloudinary(t, async () => {
    destroyed = true;
    return { result: "ok" };
  });
  mockModelMethods(t, {
    articleFindById: {
      model: Article,
      method: "findById",
      value: async () => createExistingArticle(),
    },
    articleFindByIdAndUpdate: {
      model: Article,
      method: "findByIdAndUpdate",
      value: (id, updates) =>
        createQuery({ ...createExistingArticle(), ...updates }),
    },
    articleExists: {
      model: Article,
      method: "exists",
      value: async () => true,
    },
    imageFind: { model: ImageAsset, method: "find", value: imageAssetQuery },
    imageDeleteOne: {
      model: ImageAsset,
      method: "deleteOne",
      value: async () => {
        deletedAsset = true;
        return { deletedCount: 1 };
      },
    },
    settingsExists: {
      model: SiteSettings,
      method: "exists",
      value: async () => false,
    },
  });

  const response = createResponse();
  await updateArticle(
    {
      params: { id: articleId },
      admin: { _id: adminId },
      body: {
        coverImage: {
          url: "https://untrusted.example/replacement.jpg",
          publicId: newPublicId,
          alt: "New cover",
        },
      },
    },
    response
  );

  assert.equal(response.statusCode, 200);
  assert.equal(destroyed, false);
  assert.equal(deletedAsset, false);
  assert.deepEqual(response.body.data.imageCleanup, {
    deleted: [],
    failed: [],
  });
});

test("deleting an article cleans up its unused registered images", async (t) => {
  const destroyed = [];
  let deletedAsset;
  const deletedArticle = {
    ...createExistingArticle(),
  };

  mockCloudinary(t, async (publicId) => {
    destroyed.push(publicId);
    return { result: "ok" };
  });
  mockModelMethods(t, {
    articleFindByIdAndDelete: {
      model: Article,
      method: "findByIdAndDelete",
      value: () => createQuery(deletedArticle),
    },
    articleExists: {
      model: Article,
      method: "exists",
      value: async () => false,
    },
    imageFind: { model: ImageAsset, method: "find", value: imageAssetQuery },
    imageDeleteOne: {
      model: ImageAsset,
      method: "deleteOne",
      value: async (filter) => {
        deletedAsset = filter;
        return { deletedCount: 1 };
      },
    },
    settingsExists: {
      model: SiteSettings,
      method: "exists",
      value: async () => false,
    },
  });

  const response = createResponse();
  await deleteArticle(
    {
      params: { id: articleId },
      admin: { _id: adminId },
    },
    response
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(destroyed, [oldPublicId]);
  assert.equal(deletedAsset._id.toString(), oldAsset._id.toString());
  assert.deepEqual(response.body.data.imageCleanup.deleted, [
    oldAsset._id.toString(),
  ]);
});
