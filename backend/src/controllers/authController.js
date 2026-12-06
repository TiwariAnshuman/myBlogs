import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

import { getAuthCookieOptions, getJwtConfig } from "../config/auth.js";
import Admin from "../models/Admin.js";
import { sendValidationError } from "../utils/validation.js";

const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(),
    password: z
      .string()
      .min(1)
      .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
        message: "Password is too long.",
      }),
  })
  .strict();

function safeAdmin(admin) {
  return {
    id: admin._id.toString(),
    email: admin.email,
  };
}

export async function login(req, res) {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const { email, password } = parsed.data;
  const admin = await Admin.findOne({ email }).select("+passwordHash");

  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  const updatedAdmin = await Admin.findByIdAndUpdate(
    admin._id,
    { lastLoginAt: new Date() },
    { returnDocument: "after" }
  ).select("_id email");

  if (!updatedAdmin) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  const { secret, expiresIn, cookieName, maxAge } = getJwtConfig();
  const token = jwt.sign(
    { sub: updatedAdmin._id.toString() },
    secret,
    { expiresIn, algorithm: "HS256" }
  );

  res.cookie(cookieName, token, {
    ...getAuthCookieOptions(),
    maxAge,
  });

  return res.status(200).json({
    success: true,
    message: "Login successful",
    admin: safeAdmin(updatedAdmin),
  });
}

export function logout(req, res) {
  const { cookieName } = getJwtConfig();
  res.clearCookie(cookieName, getAuthCookieOptions());

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
}

export function getCurrentAdmin(req, res) {
  return res.status(200).json({
    success: true,
    admin: safeAdmin(req.admin),
  });
}
