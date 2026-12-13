import mongoose from "mongoose";

const aboutImageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2048,
    },

    publicId: {
      type: String,
      default: "",
      trim: true,
      maxlength: 255,
    },

    alt: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
  },
  { _id: false }
);

const faviconSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2048,
    },

    publicId: {
      type: String,
      default: "",
      trim: true,
      maxlength: 255,
    },
  },
  { _id: false }
);

const socialLinksSchema = new mongoose.Schema(
  {
    instagram: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2048,
    },

    x: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2048,
    },

    linkedin: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2048,
    },

    email: {
      type: String,
      default: "",
      trim: true,
      maxlength: 254,
    },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "main",
      enum: ["main"],
      unique: true,
    },

    aboutProfileImage: {
      type: aboutImageSchema,
      default: () => ({}),
    },

    aboutAdditionalImage: {
      type: aboutImageSchema,
      default: () => ({}),
    },

    logo: {
      type: aboutImageSchema,
      default: () => ({}),
    },

    favicon: {
      type: faviconSchema,
      default: () => ({}),
    },

    socialLinks: {
      type: socialLinksSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

const SiteSettings = mongoose.model("SiteSettings", siteSettingsSchema);

export default SiteSettings;
