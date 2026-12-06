import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { z } from "zod";

import Admin from "../models/Admin.js";

dotenv.config();

const emailSchema = z.string().trim().toLowerCase().email();

async function promptEmail() {
  const interface_ = createInterface({ input: stdin, output: stdout });

  try {
    return await interface_.question("Admin email: ");
  } finally {
    interface_.close();
  }
}

async function promptHiddenPassword() {
  if (!stdin.isTTY) {
    throw new Error(
      "Set ADMIN_PASSWORD in the environment when running without an interactive terminal."
    );
  }

  stdout.write("Admin password (input hidden): ");
  stdin.setRawMode(true);
  stdin.resume();

  return new Promise((resolve, reject) => {
    let password = "";
    let settled = false;

    const finish = (error) => {
      if (settled) return;
      settled = true;
      stdin.removeListener("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write("\n");

      if (error) reject(error);
      else resolve(password);
    };

    const onData = (chunk) => {
      for (const character of chunk.toString()) {
        if (character === "\u0003") {
          finish(new Error("Admin creation cancelled."));
          return;
        }

        if (character === "\r" || character === "\n") {
          finish();
          return;
        }

        if (character === "\u007f" || character === "\b") {
          password = password.slice(0, -1);
        } else {
          password += character;
        }
      }
    };

    stdin.on("data", onData);
  });
}

async function createAdmin() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI must be configured before creating an Admin.");
  }

  const emailInput = process.env.ADMIN_EMAIL || (await promptEmail());
  const emailResult = emailSchema.safeParse(emailInput);

  if (!emailResult.success) {
    throw new Error("ADMIN_EMAIL must be a valid email address.");
  }

  const password = process.env.ADMIN_PASSWORD || (await promptHiddenPassword());

  if (
    typeof password !== "string" ||
    password.length < 12 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new Error(
      "Admin password must be at least 12 characters and no more than 72 UTF-8 bytes."
    );
  }

  await mongoose.connect(process.env.MONGO_URI);

  try {
    const existingAdmins = await Admin.find().select("+passwordHash");

    if (existingAdmins.length > 1) {
      throw new Error(
        "Multiple Admin accounts already exist. Refusing to modify them."
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    if (existingAdmins.length === 1) {
      const existingAdmin = existingAdmins[0];
      const legacySeedEmail = (
        process.env.DEV_ADMIN_EMAIL || "local-dev-author@localhost.invalid"
      )
        .trim()
        .toLowerCase();
      const isLegacyDevelopmentSeed =
        process.env.NODE_ENV !== "production" &&
        existingAdmin.email === legacySeedEmail &&
        /^scrypt\$[a-f\d]{32}\$[a-f\d]{128}$/i.test(
          existingAdmin.passwordHash
        );

      if (!isLegacyDevelopmentSeed) {
        throw new Error(
          "An Admin account already exists. Refusing to create another."
        );
      }

      existingAdmin.email = emailResult.data;
      existingAdmin.passwordHash = passwordHash;
      await existingAdmin.save();
      console.log(`Legacy development Admin upgraded: ${existingAdmin.email}`);
    } else {
      const admin = await Admin.create({
        email: emailResult.data,
        passwordHash,
      });
      console.log(`Admin account created: ${admin.email}`);
    }
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin().catch((error) => {
  console.error("Could not create Admin:", error.message);
  process.exitCode = 1;
});
