import { z } from "zod";

import Article from "../models/Article.js";
import Tag from "../models/Tag.js";
import {
  isValidObjectId,
  sendValidationError,
} from "../utils/validation.js";

const tagFields = {
  name: z.string().trim().min(1).max(30),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Slug must contain lowercase letters, numbers, and hyphens.",
    }),
};

const createTagSchema = z.object(tagFields).strict();

const updateTagSchema = z
  .object(tagFields)
  .partial()
  .strict()
  .refine((fields) => Object.keys(fields).length > 0, {
    message: "Provide at least one tag field to update.",
  });

async function findNameConflict(name, excludedId) {
  const filter = { name };

  if (excludedId) {
    filter._id = { $ne: excludedId };
  }

  return Tag.findOne(filter)
    .collation({ locale: "en", strength: 2 })
    .select("_id")
    .lean();
}

export async function createTag(req, res) {
  const parsed = createTagSchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  if (await findNameConflict(parsed.data.name)) {
    return res.status(409).json({
      success: false,
      message: "A tag with this name or slug already exists.",
    });
  }

  const tag = await Tag.create(parsed.data);

  return res.status(201).json({
    success: true,
    data: { tag },
  });
}

export async function getTags(req, res) {
  const tags = await Tag.find()
    .collation({ locale: "en", strength: 2 })
    .sort({ name: 1, _id: 1 })
    .lean();

  return res.status(200).json({
    success: true,
    data: { tags },
  });
}

export async function getTagById(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Tag ID must be a valid ObjectId.",
    });
  }

  const tag = await Tag.findById(id).lean();

  if (!tag) {
    return res.status(404).json({
      success: false,
      message: "Tag not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: { tag },
  });
}

export async function updateTag(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Tag ID must be a valid ObjectId.",
    });
  }

  const parsed = updateTagSchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const existingTag = await Tag.findById(id).select("_id").lean();

  if (!existingTag) {
    return res.status(404).json({
      success: false,
      message: "Tag not found.",
    });
  }

  if (
    parsed.data.name &&
    (await findNameConflict(parsed.data.name, existingTag._id))
  ) {
    return res.status(409).json({
      success: false,
      message: "A tag with this name or slug already exists.",
    });
  }

  const tag = await Tag.findByIdAndUpdate(id, parsed.data, {
    returnDocument: "after",
    runValidators: true,
  }).lean();

  if (!tag) {
    return res.status(404).json({
      success: false,
      message: "Tag not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: { tag },
  });
}

export async function deleteTag(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Tag ID must be a valid ObjectId.",
    });
  }

  const tag = await Tag.findById(id).select("_id").lean();

  if (!tag) {
    return res.status(404).json({
      success: false,
      message: "Tag not found.",
    });
  }

  const articleCount = await Article.countDocuments({ tags: id });

  if (articleCount > 0) {
    return res.status(409).json({
      success: false,
      message: "Tag cannot be deleted while articles reference it.",
      details: { articleCount },
    });
  }

  await Tag.deleteOne({ _id: id });

  return res.status(200).json({
    success: true,
    data: { deletedId: id },
  });
}
