import { z } from "zod";

import Article from "../models/Article.js";
import Category from "../models/Category.js";
import {
  isValidObjectId,
  sendValidationError,
} from "../utils/validation.js";

const categoryFields = {
  name: z.string().trim().min(1).max(50),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Slug must contain lowercase letters, numbers, and hyphens.",
    }),
  description: z.string().trim().max(300).optional(),
  isActive: z.boolean().optional(),
};

const createCategorySchema = z.object(categoryFields).strict();

const updateCategorySchema = z
  .object(categoryFields)
  .partial()
  .strict()
  .refine((fields) => Object.keys(fields).length > 0, {
    message: "Provide at least one category field to update.",
  });

async function findNameConflict(name, excludedId) {
  const filter = { name };

  if (excludedId) {
    filter._id = { $ne: excludedId };
  }

  return Category.findOne(filter)
    .collation({ locale: "en", strength: 2 })
    .select("_id")
    .lean();
}

export async function createCategory(req, res) {
  const parsed = createCategorySchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  if (await findNameConflict(parsed.data.name)) {
    return res.status(409).json({
      success: false,
      message: "A category with this name or slug already exists.",
    });
  }

  const category = await Category.create(parsed.data);

  return res.status(201).json({
    success: true,
    data: { category },
  });
}

export async function getCategories(req, res) {
  const categories = await Category.find()
    .collation({ locale: "en", strength: 2 })
    .sort({ name: 1, _id: 1 })
    .lean();

  return res.status(200).json({
    success: true,
    data: { categories },
  });
}

export async function getCategoryById(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Category ID must be a valid ObjectId.",
    });
  }

  const category = await Category.findById(id).lean();

  if (!category) {
    return res.status(404).json({
      success: false,
      message: "Category not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: { category },
  });
}

export async function updateCategory(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Category ID must be a valid ObjectId.",
    });
  }

  const parsed = updateCategorySchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const existingCategory = await Category.findById(id).select("_id").lean();

  if (!existingCategory) {
    return res.status(404).json({
      success: false,
      message: "Category not found.",
    });
  }

  if (
    parsed.data.name &&
    (await findNameConflict(parsed.data.name, existingCategory._id))
  ) {
    return res.status(409).json({
      success: false,
      message: "A category with this name or slug already exists.",
    });
  }

  const category = await Category.findByIdAndUpdate(id, parsed.data, {
    returnDocument: "after",
    runValidators: true,
  }).lean();

  if (!category) {
    return res.status(404).json({
      success: false,
      message: "Category not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: { category },
  });
}

export async function deleteCategory(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Category ID must be a valid ObjectId.",
    });
  }

  const category = await Category.findById(id).select("_id").lean();

  if (!category) {
    return res.status(404).json({
      success: false,
      message: "Category not found.",
    });
  }

  const articleCount = await Article.countDocuments({ category: id });

  if (articleCount > 0) {
    return res.status(409).json({
      success: false,
      message: "Category cannot be deleted while articles reference it.",
      details: { articleCount },
    });
  }

  await Category.deleteOne({ _id: id });

  return res.status(200).json({
    success: true,
    data: { deletedId: id },
  });
}
