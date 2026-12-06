import mongoose from "mongoose";

export function isValidObjectId(id) {
  return mongoose.isObjectIdOrHexString(id);
}

export function sendValidationError(res, error) {
  return res.status(400).json({
    success: false,
    message: "Validation failed.",
    errors: error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    })),
  });
}
