import { z } from "zod";

import Admin from "../models/Admin.js";
import Article from "../models/Article.js";
import Category from "../models/Category.js";
import Tag from "../models/Tag.js";
import {
  isValidObjectId,
  sendValidationError,
} from "../utils/validation.js";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, {
  message: "Must be a valid ObjectId.",
});

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isSafeContentUrl(value) {
  return (
    typeof value === "string" &&
    (/^https?:\/\//i.test(value) ||
      (value.startsWith("/") && !value.startsWith("//")))
  );
}

function isValidTiptapNode(node, state, depth = 0) {
  if (
    !isPlainObject(node) ||
    typeof node.type !== "string" ||
    !node.type.trim() ||
    depth > 64 ||
    state.nodeCount >= 10000
  ) {
    return false;
  }

  state.nodeCount += 1;

  if (node.text !== undefined && typeof node.text !== "string") {
    return false;
  }

  if (node.type === "text" && typeof node.text !== "string") {
    return false;
  }

  if (
    node.attrs !== undefined &&
    !isPlainObject(node.attrs)
  ) {
    return false;
  }

  if (node.marks !== undefined) {
    if (
      !Array.isArray(node.marks) ||
      !node.marks.every(
        (mark) =>
          isPlainObject(mark) &&
          typeof mark.type === "string" &&
          (mark.attrs === undefined || isPlainObject(mark.attrs)) &&
          (mark.type !== "link" ||
            isSafeContentUrl(mark.attrs?.href))
      )
    ) {
      return false;
    }
  }

  if (
    node.type === "image" &&
    (!isSafeContentUrl(node.attrs?.src) ||
      (node.attrs.alt !== undefined &&
        node.attrs.alt !== null &&
        typeof node.attrs.alt !== "string"))
  ) {
    return false;
  }

  if (node.content !== undefined) {
    if (
      !Array.isArray(node.content) ||
      !node.content.every((child) =>
        isValidTiptapNode(child, state, depth + 1)
      )
    ) {
      return false;
    }
  }

  return true;
}

function isValidTiptapDocument(document, { allowEmpty = false } = {}) {
  if (
    !isPlainObject(document) ||
    document.type !== "doc" ||
    !Array.isArray(document.content) ||
    (!allowEmpty && document.content.length === 0)
  ) {
    return false;
  }

  if (allowEmpty && document.content.length === 0) {
    return true;
  }

  const state = { nodeCount: 0 };
  return document.content.every((node) =>
    isValidTiptapNode(node, state, 1)
  );
}

function extractTiptapText(node) {
  if (Array.isArray(node)) {
    return node.map(extractTiptapText).filter(Boolean).join(" ");
  }

  if (!isPlainObject(node)) {
    return "";
  }

  const ownText = typeof node.text === "string" ? node.text : "";
  const childText = Array.isArray(node.content)
    ? extractTiptapText(node.content)
    : "";

  return [ownText, childText].filter(Boolean).join(" ");
}

const contentSchema = z.custom(
  (document) => isValidTiptapDocument(document, { allowEmpty: true }),
  {
    message: "Content must be a valid Tiptap document.",
  }
);

const emptyTiptapDocument = {
  type: "doc",
  content: [],
};

const tagIdsSchema = z
  .array(objectIdSchema)
  .max(30)
  .refine((tagIds) => new Set(tagIds).size === tagIds.length, {
    message: "Tag IDs must not contain duplicates.",
  });

const coverImageSchema = z
  .object({
    url: z
      .string()
      .trim()
      .max(2048)
      .refine(
        (url) => url === "" || isSafeContentUrl(url),
        "Cover image URL must use HTTP(S) or a site-relative path."
      )
      .optional(),
    publicId: z.string().trim().max(255).optional(),
    alt: z.string().trim().max(200).optional(),
  })
  .strict();

const seoSchema = z
  .object({
    title: z.string().trim().max(70).optional(),
    description: z.string().trim().max(170).optional(),
  })
  .strict();

const articleFields = {
  title: z.string().trim().min(1).max(150),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1)
    .max(150)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Slug must contain lowercase letters, numbers, and hyphens.",
    }),
  excerpt: z.string().trim().min(1).max(300),
  content: contentSchema.optional(),
  category: objectIdSchema.nullable().optional(),
  tags: tagIdsSchema.optional(),
  coverImage: coverImageSchema.optional(),
  seo: seoSchema.optional(),
  status: z.enum(["draft", "published"]).optional(),
};

function validatePublicationRequirements({ category, content }, res) {
  if (!category) {
    res.status(400).json({
      success: false,
      message: "Choose an active category before publishing.",
    });
    return false;
  }

  if (!isValidTiptapDocument(content)) {
    res.status(400).json({
      success: false,
      message: "Add meaningful article content before publishing.",
    });
    return false;
  }

  if (!extractTiptapText(content).trim()) {
    res.status(400).json({
      success: false,
      message: "Add text to the article before publishing.",
    });
    return false;
  }

  return true;
}

const createArticleSchema = z
  .object({
    ...articleFields,
    status: z.enum(["draft", "published"]).default("draft"),
  })
  .strict();

const updateArticleSchema = z
  .object(articleFields)
  .partial()
  .strict()
  .refine((fields) => Object.keys(fields).length > 0, {
    message: "Provide at least one article field to update.",
  });

const listFields = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  category: objectIdSchema.optional(),
  tag: objectIdSchema.optional(),
  search: z.string().trim().min(1).max(120).optional(),
};

const publicListQuerySchema = z.object(listFields).strict();
const adminListQuerySchema = z
  .object({
    ...listFields,
    status: z.enum(["all", "draft", "published"]).default("all"),
    title: z.string().trim().min(1).max(120).optional(),
    sort: z.enum(["newest", "oldest"]).optional(),
  })
  .strict();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function validateReferences({ category, tags }, res) {
  if (category) {
    const activeCategory = await Category.exists({
      _id: category,
      isActive: true,
    });

    if (!activeCategory) {
      res.status(400).json({
        success: false,
        message: "Category must exist and be active.",
      });
      return false;
    }
  }

  if (tags?.length) {
    const existingTagCount = await Tag.countDocuments({
      _id: { $in: tags },
    });

    if (existingTagCount !== tags.length) {
      res.status(400).json({
        success: false,
        message: "One or more supplied tags do not exist.",
      });
      return false;
    }
  }

  return true;
}

async function resolveCreatedBy(req, res) {
  let adminId = req.admin?._id;

  if (!adminId && process.env.NODE_ENV !== "production") {
    adminId = process.env.DEV_ADMIN_ID;
  }

  if (!adminId || !isValidObjectId(String(adminId))) {
    res.status(503).json({
      success: false,
      message:
        "No valid admin context is available. Configure DEV_ADMIN_ID locally or use authenticated admin middleware.",
    });
    return null;
  }

  const adminExists = await Admin.exists({ _id: adminId });

  if (!adminExists) {
    res.status(503).json({
      success: false,
      message:
        "The configured article author does not match an existing Admin record.",
    });
    return null;
  }

  return adminId;
}

function buildArticleFilter({
  category,
  categoryIds = [],
  tag,
  search,
  title,
  status,
}) {
  const filter = {};

  if (status === "public") {
    filter.status = "published";
    filter.publishedAt = { $ne: null };
  } else if (status && status !== "all") {
    filter.status = status;
  }

  if (category) {
    filter.category = category;
  }

  if (tag) {
    filter.tags = tag;
  }

  if (title) {
    filter.title = new RegExp(escapeRegex(title), "i");
  }

  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { title: searchRegex },
      { excerpt: searchRegex },
      { searchText: searchRegex },
    ];

    if (categoryIds.length > 0) {
      filter.$or.push({ category: { $in: categoryIds } });
    }
  }

  return filter;
}

async function validateListReferences(query, res) {
  if (query.category && !(await Category.exists({ _id: query.category }))) {
    res.status(404).json({
      success: false,
      message: "Category filter not found.",
    });
    return false;
  }

  if (query.tag && !(await Tag.exists({ _id: query.tag }))) {
    res.status(404).json({
      success: false,
      message: "Tag filter not found.",
    });
    return false;
  }

  return true;
}

async function listArticles(req, res, { admin = false } = {}) {
  const schema = admin ? adminListQuerySchema : publicListQuerySchema;
  const parsed = schema.safeParse(req.query);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const query = parsed.data;

  if (!(await validateListReferences(query, res))) {
    return;
  }

  const categoryIds = query.search
    ? await Category.find({
        name: new RegExp(escapeRegex(query.search), "i"),
      }).distinct("_id")
    : [];
  const filter = buildArticleFilter({
    ...query,
    categoryIds,
    status: admin ? query.status : "public",
  });
  const skip = (query.page - 1) * query.limit;
  const sortDirection = query.sort === "oldest" ? 1 : -1;
  const sort =
    admin && query.sort
      ? { createdAt: sortDirection, _id: sortDirection }
      : { publishedAt: -1, _id: -1 };

  const [total, articles] = await Promise.all([
    Article.countDocuments(filter),
    Article.find(filter)
      .select("-createdBy")
      .populate({ path: "category", select: "name slug" })
      .populate({ path: "tags", select: "name slug" })
      .sort(sort)
      .skip(skip)
      .limit(query.limit)
      .lean(),
  ]);

  return res.status(200).json({
    success: true,
    data: {
      articles,
      pagination: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
      },
    },
  });
}

export async function getPublishedArticles(req, res) {
  return listArticles(req, res);
}

export async function getAdminArticles(req, res) {
  return listArticles(req, res, { admin: true });
}

export async function getAdminArticleById(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Article ID must be a valid ObjectId.",
    });
  }

  const article = await Article.findById(id)
    .select("-createdBy -searchText")
    .populate({ path: "category", select: "name slug isActive" })
    .populate({ path: "tags", select: "name slug" })
    .lean();

  if (!article) {
    return res.status(404).json({
      success: false,
      message: "Article not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: { article },
  });
}

export async function getPublishedArticleById(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Article ID must be a valid ObjectId.",
    });
  }

  const article = await Article.findOne({
    _id: id,
    status: "published",
    publishedAt: { $ne: null },
  })
    .select("-createdBy")
    .populate({ path: "category", select: "name slug" })
    .populate({ path: "tags", select: "name slug" })
    .lean();

  if (!article) {
    return res.status(404).json({
      success: false,
      message: "Published article not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: { article },
  });
}

export async function getPublishedArticleBySlug(req, res) {
  const slug = req.params.slug.trim().toLowerCase();
  const article = await Article.findOne({
    slug,
    status: "published",
    publishedAt: { $ne: null },
  })
    .select("-createdBy")
    .populate({ path: "category", select: "name slug" })
    .populate({ path: "tags", select: "name slug" })
    .lean();

  if (!article) {
    return res.status(404).json({
      success: false,
      message: "Published article not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: { article },
  });
}

export async function createArticle(req, res) {
  const parsed = createArticleSchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const content = parsed.data.content ?? emptyTiptapDocument;

  if (
    parsed.data.status === "published" &&
    !validatePublicationRequirements(
      { category: parsed.data.category, content },
      res
    )
  ) {
    return;
  }

  if (!(await validateReferences(parsed.data, res))) {
    return;
  }

  const createdBy = await resolveCreatedBy(req, res);

  if (!createdBy) {
    return;
  }

  const { status, ...editableFields } = parsed.data;
  const article = await Article.create({
    ...editableFields,
    content,
    tags: parsed.data.tags ?? [],
    status,
    publishedAt: status === "published" ? new Date() : null,
    searchText: extractTiptapText(content).trim(),
    createdBy,
  });

  const responseArticle = await Article.findById(article._id)
    .select("-createdBy")
    .populate({ path: "category", select: "name slug" })
    .populate({ path: "tags", select: "name slug" })
    .lean();

  return res.status(201).json({
    success: true,
    data: { article: responseArticle },
  });
}

export async function updateArticle(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Article ID must be a valid ObjectId.",
    });
  }

  const parsed = updateArticleSchema.safeParse(req.body);

  if (!parsed.success) {
    return sendValidationError(res, parsed.error);
  }

  const existingArticle = await Article.findById(id);

  if (!existingArticle) {
    return res.status(404).json({
      success: false,
      message: "Article not found.",
    });
  }

  const nextStatus = parsed.data.status ?? existingArticle.status;
  const nextCategory = Object.hasOwn(parsed.data, "category")
    ? parsed.data.category
    : existingArticle.category;
  const nextContent =
    parsed.data.content ?? existingArticle.content ?? emptyTiptapDocument;

  if (
    nextStatus === "published" &&
    !validatePublicationRequirements(
      { category: nextCategory, content: nextContent },
      res
    )
  ) {
    return;
  }

  if (
    !(await validateReferences(
      nextStatus === "published"
        ? { ...parsed.data, category: nextCategory }
        : parsed.data,
      res
    ))
  ) {
    return;
  }

  const updates = { ...parsed.data };

  if (parsed.data.content) {
    updates.searchText = extractTiptapText(parsed.data.content).trim();
  }

  if (parsed.data.status === "draft") {
    updates.publishedAt = null;
  } else if (parsed.data.status === "published") {
    updates.publishedAt =
      existingArticle.status === "published" && existingArticle.publishedAt
        ? existingArticle.publishedAt
        : new Date();
  }

  const article = await Article.findByIdAndUpdate(id, updates, {
    returnDocument: "after",
    runValidators: true,
  })
    .select("-searchText -createdBy")
    .populate({ path: "category", select: "name slug" })
    .populate({ path: "tags", select: "name slug" })
    .lean();

  if (!article) {
    return res.status(404).json({
      success: false,
      message: "Article not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: { article },
  });
}

export async function deleteArticle(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Article ID must be a valid ObjectId.",
    });
  }

  const article = await Article.findByIdAndDelete(id).select("_id").lean();

  if (!article) {
    return res.status(404).json({
      success: false,
      message: "Article not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: { deletedId: id },
  });
}
