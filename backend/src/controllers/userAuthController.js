import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

import { getAuthCookieOptions, getReaderJwtConfig } from "../config/auth.js";
import User from "../models/User.js";
import { uploadImage } from "../services/cloudinaryService.js";
import { sendValidationError } from "../utils/validation.js";

const registerSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    email: z.string().trim().toLowerCase().email(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password is too long")
      .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
        message: "Password is too long.",
      }),
  })
  .strict();

const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1).max(72),
  })
  .strict();

const updateSchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    avatar: z.string().trim().url().max(2048).optional().nullable(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required.",
  });

function safeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    avatar: user.avatar ?? null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function register(req, res) {
  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const { name, email, password } = parsed.data;

  const existingUser = await User.findOne({ email }).lean();

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists.",
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email,
    passwordHash,
  });

  const { secret, expiresIn, cookieName, maxAge } = getReaderJwtConfig();
  const token = jwt.sign(
    { sub: user._id.toString() },
    secret,
    { expiresIn, algorithm: "HS256" }
  );

  res.cookie(cookieName, token, {
    ...getAuthCookieOptions(),
    maxAge,
  });

  return res.status(201).json({
    success: true,
    message: "Registration successful",
    user: safeUser(user),
  });
}

export async function login(req, res) {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const { email, password } = parsed.data;
  const user = await User.findOne({ email }).select("+passwordHash");

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  const { secret, expiresIn, cookieName, maxAge } = getReaderJwtConfig();
  const token = jwt.sign(
    { sub: user._id.toString() },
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
    user: safeUser(user),
  });
}

export function logout(req, res) {
  const { cookieName } = getReaderJwtConfig();
  res.clearCookie(cookieName, getAuthCookieOptions());

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
}

export async function getMe(req, res) {
  const user = await User.findById(req.user._id)
    .select("_id name email avatar createdAt updatedAt")
    .lean();

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }

  return res.status(200).json({
    success: true,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      avatar: user.avatar ?? null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  });
}

export async function updateMe(req, res) {
  const parsed = updateSchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const { name, avatar } = parsed.data;
  const update = {};

  if (name !== undefined) {
    update.name = name;
  }

  if (avatar !== undefined) {
    update.avatar = avatar === null ? null : avatar;
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    update,
    { returnDocument: "after", runValidators: true }
  )
    .select("_id name email avatar createdAt updatedAt")
    .lean();

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Profile updated",
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      avatar: user.avatar ?? null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  });
}

export async function uploadAvatar(req, res) {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "An image file is required.",
    });
  }

  const uploaded = await uploadImage(req.file, { folder: "avatars" });

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: uploaded.url },
    { returnDocument: "after" }
  )
    .select("_id name email avatar createdAt updatedAt")
    .lean();

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Avatar updated",
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      avatar: user.avatar ?? null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  });
}

