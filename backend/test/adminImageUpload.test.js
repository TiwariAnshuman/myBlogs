import assert from "node:assert/strict";
import { once } from "node:events";
import cookieParser from "cookie-parser";
import express from "express";
import { Writable } from "node:stream";
import test from "node:test";
import { v2 as cloudinary } from "cloudinary";

import Article from "../src/models/Article.js";
import ImageAsset from "../src/models/ImageAsset.js";
import SiteSettings from "../src/models/SiteSettings.js";
import {
  deleteAdminImage,
  uploadAdminImage,
} from "../src/controllers/imageUploadController.js";
import adminUploadRoutes from "../src/routes/adminUploadRoutes.js";
import { parseImageUpload } from "../src/middleware/imageUploadMiddleware.js";

async function startServer(app) {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  return server;
}

async function stopServer(server) {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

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

test("admin upload and deletion routes reject unauthenticated requests", async () => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-secret-".repeat(6);

  const app = express();
  app.use(cookieParser());
  app.use("/api/admin/upload", adminUploadRoutes);
  const server = await startServer(app);

  try {
    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}/api/admin/upload`;
    const uploadResponse = await fetch(baseUrl, {
      method: "POST",
      headers: { Origin: "http://localhost:5173" },
      body: new FormData(),
    });
    const deleteResponse = await fetch(
      `${baseUrl}/64f000000000000000000001`,
      {
        method: "DELETE",
        headers: { Origin: "http://localhost:5173" },
      }
    );

    assert.equal(uploadResponse.status, 401);
    assert.equal(deleteResponse.status, 401);
  } finally {
    await stopServer(server);

    if (previousSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = previousSecret;
    }
  }
});

test("image upload middleware parses a supported multipart image", async () => {
  const app = express();
  app.post("/", parseImageUpload, (req, res) => {
    res.status(200).json({
      filename: req.file.originalname,
      folder: req.body.folder,
    });
  });
  const server = await startServer(app);

  try {
    const address = server.address();
    const form = new FormData();
    form.append("folder", "about");
    form.append(
      "image",
      new Blob([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      ], { type: "image/png" }),
      "portrait.png"
    );

    const response = await fetch(`http://127.0.0.1:${address.port}/`, {
      method: "POST",
      body: form,
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      filename: "portrait.png",
      folder: "about",
    });
  } finally {
    await stopServer(server);
  }
});

test("image upload middleware rejects unsupported MIME types", async () => {
  const app = express();
  app.post("/", parseImageUpload, (req, res) => res.sendStatus(200));
  const server = await startServer(app);

  try {
    const address = server.address();
    const form = new FormData();
    form.append("folder", "about");
    form.append(
      "image",
      new Blob(["<svg></svg>"], { type: "image/svg+xml" }),
      "image.svg"
    );

    const response = await fetch(`http://127.0.0.1:${address.port}/`, {
      method: "POST",
      body: form,
    });

    assert.equal(response.status, 415);
    assert.equal(
      (await response.json()).message,
      "Only JPG, JPEG, PNG, and WEBP images are supported."
    );
  } finally {
    await stopServer(server);
  }
});

test("admin uploads store Cloudinary delivery metadata in the asset registry", async (t) => {
  const originalCreate = ImageAsset.create;
  const originalUploadStream = cloudinary.uploader.upload_stream;
  const originalUrl = cloudinary.url;
  const originalEnvironment = {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  };
  const publicId = "myblogs/articles/test-cover";
  const deliveryUrl =
    "https://res.cloudinary.com/test/image/upload/f_auto,q_auto/test-cover";
  const adminId = "64f000000000000000000002";
  const assetId = "64f000000000000000000006";
  const createdAt = new Date("2026-01-02T03:04:05.000Z");
  let savedAsset;
  let uploadOptions;
  let deliveryOptions;

  process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
  process.env.CLOUDINARY_API_KEY = "test-key";
  process.env.CLOUDINARY_API_SECRET = "test-secret";
  cloudinary.uploader.upload_stream = (options, callback) => {
    uploadOptions = options;
    const stream = new Writable({
      write(_chunk, _encoding, done) {
        done();
      },
    });
    process.nextTick(() => callback(null, { public_id: publicId }));
    return stream;
  };
  cloudinary.url = (uploadedPublicId, options) => {
    assert.equal(uploadedPublicId, publicId);
    deliveryOptions = options;
    return deliveryUrl;
  };
  ImageAsset.create = async (data) => {
    savedAsset = data;
    return {
      ...data,
      _id: { toString: () => assetId },
      createdAt,
    };
  };

  t.after(() => {
    ImageAsset.create = originalCreate;
    cloudinary.uploader.upload_stream = originalUploadStream;
    cloudinary.url = originalUrl;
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

  const response = createResponse();
  await uploadAdminImage(
    {
      body: { folder: "articles" },
      file: {
        buffer: Buffer.from([
          0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
        ]),
        mimetype: "image/png",
      },
      admin: { _id: adminId },
    },
    response
  );

  assert.equal(uploadOptions.folder, "myblogs/articles");
  assert.deepEqual(deliveryOptions.transformation, [
    { quality: "auto", fetch_format: "auto" },
  ]);
  assert.deepEqual(savedAsset, {
    url: deliveryUrl,
    publicId,
    folder: "articles",
    owner: adminId,
  });
  assert.equal(response.statusCode, 201);
  assert.deepEqual(response.body.data.asset, {
    id: assetId,
    url: deliveryUrl,
    publicId,
    folder: "articles",
    createdAt,
  });
});

test("Cloudinary uploads are removed if asset registration fails", async (t) => {
  const originalCreate = ImageAsset.create;
  const originalUploadStream = cloudinary.uploader.upload_stream;
  const originalUrl = cloudinary.url;
  const originalDestroy = cloudinary.uploader.destroy;
  const originalEnvironment = {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  };
  const publicId = "myblogs/content/unregistered";
  const destroyed = [];

  process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
  process.env.CLOUDINARY_API_KEY = "test-key";
  process.env.CLOUDINARY_API_SECRET = "test-secret";
  cloudinary.uploader.upload_stream = (_options, callback) => {
    const stream = new Writable({
      write(_chunk, _encoding, done) {
        done();
      },
    });
    process.nextTick(() => callback(null, { public_id: publicId }));
    return stream;
  };
  cloudinary.url = () => "https://res.cloudinary.com/test/image/upload/image";
  cloudinary.uploader.destroy = async (removedPublicId, options) => {
    destroyed.push({ publicId: removedPublicId, options });
    return { result: "ok" };
  };
  ImageAsset.create = async () => {
    throw new Error("Asset registration failed.");
  };

  t.after(() => {
    ImageAsset.create = originalCreate;
    cloudinary.uploader.upload_stream = originalUploadStream;
    cloudinary.url = originalUrl;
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

  await assert.rejects(
    uploadAdminImage(
      {
        body: { folder: "content" },
        file: {
          buffer: Buffer.from([
            0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
          ]),
          mimetype: "image/png",
        },
        admin: { _id: "64f000000000000000000002" },
      },
      createResponse()
    ),
    /Asset registration failed\./
  );
  assert.deepEqual(destroyed, [
    {
      publicId,
      options: { resource_type: "image", invalidate: true },
    },
  ]);
});

test("active branding images cannot be deleted from the media library", async () => {
  const originals = {
    findOne: ImageAsset.findOne,
    articleExists: Article.exists,
    settingsExists: SiteSettings.exists,
  };
  const asset = {
    _id: "64f000000000000000000004",
    publicId: "myblogs/branding/active-logo",
    folder: "branding",
  };
  const response = createResponse();

  ImageAsset.findOne = () => ({
    lean: async () => asset,
  });
  Article.exists = async () => false;
  SiteSettings.exists = async (filter) => {
    assert.ok(filter.$or.some((entry) => entry["logo.publicId"]));
    return true;
  };

  try {
    await deleteAdminImage(
      {
        params: { assetId: asset._id },
        admin: { _id: "64f000000000000000000002" },
      },
      response
    );

    assert.equal(response.statusCode, 409);
    assert.equal(response.body.message, "Image is in use and cannot be deleted.");
  } finally {
    ImageAsset.findOne = originals.findOne;
    Article.exists = originals.articleExists;
    SiteSettings.exists = originals.settingsExists;
  }
});

test("article content images cannot be deleted while referenced", async () => {
  const originals = {
    findOne: ImageAsset.findOne,
    articleExists: Article.exists,
    settingsExists: SiteSettings.exists,
  };
  const asset = {
    _id: "64f000000000000000000005",
    publicId: "myblogs/content/inline-image",
    folder: "content",
  };
  const response = createResponse();

  ImageAsset.findOne = () => ({
    lean: async () => asset,
  });
  Article.exists = async (filter) => {
    assert.ok(
      filter.$or.some(
        (entry) => entry.cloudinaryPublicIds === asset.publicId
      )
    );
    return true;
  };
  SiteSettings.exists = async () => false;

  try {
    await deleteAdminImage(
      {
        params: { assetId: asset._id },
        admin: { _id: "64f000000000000000000002" },
      },
      response
    );

    assert.equal(response.statusCode, 409);
    assert.equal(response.body.message, "Image is in use and cannot be deleted.");
  } finally {
    ImageAsset.findOne = originals.findOne;
    Article.exists = originals.articleExists;
    SiteSettings.exists = originals.settingsExists;
  }
});
