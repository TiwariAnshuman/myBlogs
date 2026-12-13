import assert from "node:assert/strict";
import test from "node:test";

import {
  deleteImage,
  MAX_IMAGE_SIZE_BYTES,
  uploadImage,
} from "../src/services/cloudinaryService.js";

test("rejects unsupported image MIME types", async () => {
  await assert.rejects(
    uploadImage(
      { buffer: Buffer.from("not an image"), mimetype: "image/svg+xml" },
      { folder: "articles" }
    ),
    (error) => error.statusCode === 415
  );
});

test("rejects image content that does not match its MIME type", async () => {
  await assert.rejects(
    uploadImage(
      {
        buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47]),
        mimetype: "image/jpeg",
      },
      { folder: "articles" }
    ),
    (error) => error.statusCode === 415
  );
});

test("rejects images larger than the upload limit", async () => {
  await assert.rejects(
    uploadImage(
      {
        buffer: Buffer.alloc(MAX_IMAGE_SIZE_BYTES + 1),
        mimetype: "image/png",
      },
      { folder: "articles" }
    ),
    (error) => error.statusCode === 413
  );
});

test("rejects uploads to unapproved Cloudinary folders", async () => {
  const png = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);

  await assert.rejects(
    uploadImage({ buffer: png, mimetype: "image/png" }, { folder: "other" }),
    (error) => error.statusCode === 400
  );
});

test("rejects deletion from a folder other than the requested scope", async () => {
  await assert.rejects(
    deleteImage("myblogs/branding/logo", { folder: "articles" }),
    (error) => error.statusCode === 400
  );
});
