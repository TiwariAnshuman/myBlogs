import { Readable } from "node:stream";

import { getCloudinaryClient } from "../config/cloudinary.js";

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
export const IMAGE_FOLDERS = Object.freeze([
  "articles",
  "about",
  "branding",
  "content",
  "avatars",
]);

const imageFolders = {
  articles: "myblogs/articles",
  about: "myblogs/about",
  branding: "myblogs/branding",
  content: "myblogs/content",
  avatars: "myblogs/avatars",
};

const supportedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function createRequestError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getImageTypeFromBuffer(buffer) {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    )
  ) {
    return "image/png";
  }

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

function validateImageFile(file) {
  if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
    throw createRequestError("Choose a non-empty image file.", 400);
  }

  if (file.truncated || file.buffer.length > MAX_IMAGE_SIZE_BYTES) {
    throw createRequestError("Image files must be 10 MB or smaller.", 413);
  }

  if (
    typeof file.mimetype !== "string" ||
    !supportedImageTypes.has(file.mimetype.toLowerCase())
  ) {
    throw createRequestError(
      "Only JPG, JPEG, PNG, and WEBP images are supported.",
      415
    );
  }

  if (getImageTypeFromBuffer(file.buffer) !== file.mimetype.toLowerCase()) {
    throw createRequestError(
      "The uploaded file content does not match a supported image format.",
      415
    );
  }
}

function getImageFolder(folder) {
  const path = Object.hasOwn(imageFolders, folder)
    ? imageFolders[folder]
    : null;

  if (!path) {
    throw createRequestError("Image destination is not permitted.", 400);
  }

  return path;
}

export async function uploadImage(file, { folder } = {}) {
  validateImageFile(file);
  const destination = getImageFolder(folder);
  const cloudinary = getCloudinaryClient();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "image",
        folder: destination,
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          reject(createRequestError("Cloudinary image upload failed.", 502));
          return;
        }

        if (!result?.public_id) {
          reject(createRequestError("Cloudinary returned no image asset.", 502));
          return;
        }

        resolve({
          url: cloudinary.url(result.public_id, {
            secure: true,
            resource_type: "image",
            transformation: [{ quality: "auto", fetch_format: "auto" }],
          }),
          publicId: result.public_id,
        });
      }
    );

    uploadStream.on("error", () => {
      reject(createRequestError("Cloudinary image upload failed.", 502));
    });

    Readable.from([file.buffer]).pipe(uploadStream);
  });
}

export async function deleteImage(publicId, { folder } = {}) {
  const destination = getImageFolder(folder);
  const prefix = `${destination}/`;
  const assetPath =
    typeof publicId === "string" && publicId.startsWith(prefix)
      ? publicId.slice(prefix.length)
      : "";

  if (
    !assetPath ||
    assetPath
      .split("/")
      .some((segment) => !segment || segment === "." || segment === "..")
  ) {
    throw createRequestError("Image asset is outside the permitted folder.", 400);
  }

  const cloudinary = getCloudinaryClient();
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });

  if (result.result === "not found") {
    return { deleted: false };
  }

  if (result.result !== "ok") {
    throw createRequestError("Cloudinary image deletion failed.", 502);
  }

  return { deleted: true };
}
