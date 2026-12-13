import mongoose from "mongoose";

import { IMAGE_FOLDERS } from "../services/cloudinaryService.js";

const imageAssetSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048,
    },

    publicId: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      maxlength: 255,
    },

    folder: {
      type: String,
      required: true,
      enum: IMAGE_FOLDERS,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

imageAssetSchema.index({ owner: 1, createdAt: -1 });

const ImageAsset = mongoose.model("ImageAsset", imageAssetSchema);

export default ImageAsset;
