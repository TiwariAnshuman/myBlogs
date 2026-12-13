import { z } from "zod";

import Article from "../models/Article.js";
import ImageAsset from "../models/ImageAsset.js";
import SiteSettings from "../models/SiteSettings.js";
import {
  deleteImage,
  IMAGE_FOLDERS,
  uploadImage,
} from "../services/cloudinaryService.js";
import {
  isValidObjectId,
  sendValidationError,
} from "../utils/validation.js";

const uploadRequestSchema = z
  .object({
    folder: z.enum(IMAGE_FOLDERS),
  })
  .strict();

const listRequestSchema = z
  .object({
    folder: z.enum(IMAGE_FOLDERS).optional(),
  })
  .strict();

function serializeImageAsset(asset) {
  return {
    id: asset._id.toString(),
    url: asset.url,
    publicId: asset.publicId,
    folder: asset.folder,
    createdAt: asset.createdAt,
  };
}

export async function getAdminImages(req, res) {
  const parsed = listRequestSchema.safeParse(req.query);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const filter = { owner: req.admin._id };

  if (parsed.data.folder) {
    filter.folder = parsed.data.folder;
  }

  const assets = await ImageAsset.find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return res.status(200).json({
    success: true,
    data: { assets: assets.map(serializeImageAsset) },
  });
}

export async function uploadAdminImage(req, res) {
  const parsed = uploadRequestSchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "An image file is required.",
    });
  }

  const uploaded = await uploadImage(req.file, {
    folder: parsed.data.folder,
  });

  let asset;

  try {
    asset = await ImageAsset.create({
      url: uploaded.url,
      publicId: uploaded.publicId,
      folder: parsed.data.folder,
      owner: req.admin._id,
    });
  } catch (error) {
    try {
      await deleteImage(uploaded.publicId, {
        folder: parsed.data.folder,
      });
    } catch (cleanupError) {
      console.error(
        "Could not clean up Cloudinary image after asset metadata save failed:",
        cleanupError
      );
    }

    throw error;
  }

  return res.status(201).json({
    success: true,
    data: { asset: serializeImageAsset(asset) },
  });
}

export async function deleteAdminImage(req, res) {
  const { assetId } = req.params;

  if (!isValidObjectId(assetId)) {
    return res.status(400).json({
      success: false,
      message: "Image asset ID must be a valid ObjectId.",
    });
  }

  const asset = await ImageAsset.findOne({
    _id: assetId,
    owner: req.admin._id,
  }).lean();

  if (!asset) {
    return res.status(404).json({
      success: false,
      message: "Image asset not found.",
    });
  }

  const [articleInUse, settingsInUse] = await Promise.all([
    Article.exists({
      $or: [
        { cloudinaryPublicIds: asset.publicId },
        { "coverImage.publicId": asset.publicId },
      ],
    }),
    SiteSettings.exists({
      $or: [
        { "aboutProfileImage.publicId": asset.publicId },
        { "aboutAdditionalImage.publicId": asset.publicId },
        { "logo.publicId": asset.publicId },
        { "favicon.publicId": asset.publicId },
      ],
    }),
  ]);

  if (articleInUse || settingsInUse) {
    return res.status(409).json({
      success: false,
      message: "Image is in use and cannot be deleted.",
    });
  }

  const deletion = await deleteImage(asset.publicId, {
    folder: asset.folder,
  });
  await ImageAsset.deleteOne({
    _id: asset._id,
    owner: req.admin._id,
  });

  return res.status(200).json({
    success: true,
    data: {
      deletedId: asset._id.toString(),
      deletedFromStorage: deletion.deleted,
    },
  });
}
