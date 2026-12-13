import multer from "multer";

import { MAX_IMAGE_SIZE_BYTES } from "../services/cloudinaryService.js";

const supportedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const receiveImage = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: 1,
    fields: 1,
    fieldSize: 64,
    parts: 2,
  },
  fileFilter(req, file, callback) {
    if (!supportedMimeTypes.has(file.mimetype.toLowerCase())) {
      const error = new Error(
        "Only JPG, JPEG, PNG, and WEBP images are supported."
      );
      error.statusCode = 415;
      callback(error);
      return;
    }

    callback(null, true);
  },
}).single("image");

export function parseImageUpload(req, res, next) {
  receiveImage(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      const fileTooLarge = error.code === "LIMIT_FILE_SIZE";
      return res.status(fileTooLarge ? 413 : 400).json({
        success: false,
        message: fileTooLarge
          ? "Image files must be 10 MB or smaller."
          : "The image upload request is invalid.",
      });
    }

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return next(error);
  });
}
