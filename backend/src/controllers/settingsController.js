import { z } from "zod";

import ImageAsset from "../models/ImageAsset.js";
import SiteSettings from "../models/SiteSettings.js";
import {
  isValidObjectId,
  sendValidationError,
} from "../utils/validation.js";

const settingFields = [
  "aboutProfileImage",
  "aboutAdditionalImage",
  "logo",
  "favicon",
];
const settingFolders = {
  aboutProfileImage: "about",
  aboutAdditionalImage: "about",
  logo: "branding",
  favicon: "branding",
};
const emptyImage = () => ({ url: "", publicId: "", alt: "" });
const emptyFavicon = () => ({ url: "", publicId: "" });
const socialProfileHosts = {
  instagram: new Set(["instagram.com", "www.instagram.com"]),
  x: new Set(["x.com", "www.x.com", "twitter.com", "www.twitter.com"]),
  linkedin: new Set(["linkedin.com", "www.linkedin.com"]),
};

const objectIdSchema = z.string().refine(isValidObjectId, {
  message: "Must be a valid ObjectId.",
});

function isSocialProfileUrl(value, allowedHosts) {
  if (!value) {
    return true;
  }

  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      allowedHosts.has(url.hostname.toLowerCase()) &&
      url.pathname !== "/" &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

function createSocialProfileSchema(field) {
  return z
    .string()
    .trim()
    .max(2048)
    .refine(
      (value) => isSocialProfileUrl(value, socialProfileHosts[field]),
      `Enter a valid HTTPS ${field} profile URL.`
    );
}

const socialLinksSchema = z
  .object({
    instagram: createSocialProfileSchema("instagram"),
    x: createSocialProfileSchema("x"),
    linkedin: createSocialProfileSchema("linkedin"),
    email: z
      .string()
      .trim()
      .max(254)
      .refine(
        (value) =>
          value === "" || z.string().email().safeParse(value).success,
        "Enter a valid email address."
      ),
  })
  .strict();

const imageUpdateSchema = z
  .object({
    assetId: objectIdSchema.nullable(),
    alt: z.string().trim().max(200),
  })
  .strict()
  .refine(({ assetId, alt }) => assetId === null || alt.length > 0, {
    message: "Provide alternative text for the selected image.",
    path: ["alt"],
  });

const assetSelectionSchema = z
  .object({
    assetId: objectIdSchema.nullable(),
  })
  .strict();

const updateSettingsSchema = z
  .object({
    aboutProfileImage: imageUpdateSchema.optional(),
    aboutAdditionalImage: imageUpdateSchema.optional(),
    logo: imageUpdateSchema.optional(),
    favicon: assetSelectionSchema.optional(),
    socialLinks: socialLinksSchema.optional(),
  })
  .strict()
  .refine((fields) => Object.keys(fields).length > 0, {
    message: "Provide at least one settings field to update.",
  });

function getImage(settings, field) {
  const image = settings?.[field];

  return {
    url: image?.url ?? "",
    publicId: image?.publicId ?? "",
    alt: image?.alt ?? "",
  };
}

function serializePublicSettings(settings) {
  return {
    aboutProfileImage: {
      url: settings?.aboutProfileImage?.url ?? "",
      alt: settings?.aboutProfileImage?.alt ?? "",
    },
    aboutAdditionalImage: {
      url: settings?.aboutAdditionalImage?.url ?? "",
      alt: settings?.aboutAdditionalImage?.alt ?? "",
    },
    logo: {
      url: settings?.logo?.url ?? "",
      alt: settings?.logo?.alt ?? "",
    },
    favicon: {
      url: settings?.favicon?.url ?? "",
    },
    socialLinks: {
      instagram: settings?.socialLinks?.instagram ?? "",
      x: settings?.socialLinks?.x ?? "",
      linkedin: settings?.socialLinks?.linkedin ?? "",
      email: settings?.socialLinks?.email ?? "",
    },
  };
}

async function serializeAdminSettings(settings, adminId) {
  const images = settingFields.map((field) => getImage(settings, field));
  const publicIds = images.map((image) => image.publicId).filter(Boolean);
  const assets = publicIds.length
    ? await ImageAsset.find({
        owner: adminId,
        publicId: { $in: publicIds },
      })
        .select("_id publicId folder")
        .lean()
    : [];

  return {
    ...Object.fromEntries(
      settingFields.map((field, index) => [
        field,
        {
          ...images[index],
          assetId:
            assets.find(
              (asset) =>
                asset.publicId === images[index].publicId &&
                asset.folder === settingFolders[field]
            )?._id.toString() ?? "",
        },
      ])
    ),
    socialLinks: {
      instagram: settings?.socialLinks?.instagram ?? "",
      x: settings?.socialLinks?.x ?? "",
      linkedin: settings?.socialLinks?.linkedin ?? "",
      email: settings?.socialLinks?.email ?? "",
    },
  };
}

export async function getPublicSettings(req, res) {
  const settings = await SiteSettings.findOne({ key: "main" }).lean();

  return res.status(200).json({
    success: true,
    data: { settings: serializePublicSettings(settings) },
  });
}

export async function getAdminSettings(req, res) {
  const settings = await SiteSettings.findOne({ key: "main" }).lean();
  const adminSettings = await serializeAdminSettings(settings, req.admin._id);

  return res.status(200).json({
    success: true,
    data: { settings: adminSettings },
  });
}

export async function updateAdminSettings(req, res) {
  const parsed = updateSettingsSchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const updates = {};

  for (const [field, value] of Object.entries(parsed.data)) {
    if (field === "socialLinks") {
      updates.socialLinks = value;
      continue;
    }

    const { assetId } = value;

    if (assetId === null) {
      updates[field] =
        field === "favicon" ? emptyFavicon() : emptyImage();
      continue;
    }

    const asset = await ImageAsset.findOne({
      _id: assetId,
      owner: req.admin._id,
      folder: settingFolders[field],
    })
      .select("url publicId")
      .lean();

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "The selected image was not found.",
      });
    }

    updates[field] =
      field === "favicon"
        ? { url: asset.url, publicId: asset.publicId }
        : { url: asset.url, publicId: asset.publicId, alt: value.alt };
  }

  const settings = await SiteSettings.findOneAndUpdate(
    { key: "main" },
    { $set: updates },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  ).lean();
  const adminSettings = await serializeAdminSettings(settings, req.admin._id);

  return res.status(200).json({
    success: true,
    data: { settings: adminSettings },
  });
}
