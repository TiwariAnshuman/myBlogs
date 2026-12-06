import { randomBytes, scryptSync } from "node:crypto";
import dotenv from "dotenv";
import mongoose from "mongoose";

import Admin from "../models/Admin.js";

dotenv.config();

async function seedDevAdmin() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("The development Admin seed cannot run in production.");
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI must be configured before seeding a local Admin.");
  }

  await mongoose.connect(process.env.MONGO_URI);

  try {
    const email = (
      process.env.DEV_ADMIN_EMAIL || "local-dev-author@localhost.invalid"
    )
      .trim()
      .toLowerCase();
    let admin = await Admin.findOne({ email }).select("_id");

    if (!admin) {
      if (await Admin.exists({})) {
        throw new Error(
          "An Admin account already exists. Refusing to seed a second account."
        );
      }

      const salt = randomBytes(16);
      const randomSecret = randomBytes(32);
      const passwordHash = [
        "scrypt",
        salt.toString("hex"),
        scryptSync(randomSecret, salt, 64).toString("hex"),
      ].join("$");

      admin = await Admin.create({ email, passwordHash });
    }

    console.log(`Development Admin record: ${admin._id}`);
    console.log("Use npm run create-admin to provision login credentials.");
  } finally {
    await mongoose.disconnect();
  }
}

seedDevAdmin().catch((error) => {
  console.error("Could not seed the local development Admin:", error.message);
  process.exitCode = 1;
});
