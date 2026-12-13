
import mongoose from "mongoose";

const articleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Article title is required"],
      trim: true,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: [true, "Article slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 150,
    },

    excerpt: {
      type: String,
      required: [true, "Article excerpt is required"],
      trim: true,
      maxlength: 300,
    },

    // Tiptap editor JSON content
    content: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({
        type: "doc",
        content: [],
      }),
    },

    searchText: {
      type: String,
      default: "",
      select: false,
    },

    cloudinaryPublicIds: {
      type: [String],
      default: [],
      select: false,
    },

    // One article belongs to one category
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [
        function () {
          return this.status === "published";
        },
        "Published articles require a category.",
      ],
    },

    // An article can have multiple tags
    tags: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Tag",
      },
    ],

    coverImage: {
      url: {
        type: String,
        default: "",
      },

      publicId: {
        type: String,
        default: "",
      },

      alt: {
        type: String,
        default: "",
      },
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },

    publishedAt: {
      type: Date,
      default: null,
    },

    seo: {
      title: {
        type: String,
        trim: true,
        maxlength: 70,
        default: "",
      },

      description: {
        type: String,
        trim: true,
        maxlength: 170,
        default: "",
      },
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Useful indexes for common queries
articleSchema.index({ status: 1, publishedAt: -1 });
articleSchema.index({ category: 1, status: 1 });
articleSchema.index({ title: "text", excerpt: "text" });
articleSchema.index({ cloudinaryPublicIds: 1 });

const Article = mongoose.model("Article", articleSchema);

export default Article;
