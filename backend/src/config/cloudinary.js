import { v2 as cloudinary } from "cloudinary";

function getRequiredSetting(name) {
  const value = process.env[name]?.trim();

  if (!value) {
    const error = new Error(`${name} must be configured before using Cloudinary.`);
    error.statusCode = 503;
    throw error;
  }

  return value;
}

export function getCloudinaryClient() {
  cloudinary.config({
    cloud_name: getRequiredSetting("CLOUDINARY_CLOUD_NAME"),
    api_key: getRequiredSetting("CLOUDINARY_API_KEY"),
    api_secret: getRequiredSetting("CLOUDINARY_API_SECRET"),
    secure: true,
  });

  return cloudinary;
}
