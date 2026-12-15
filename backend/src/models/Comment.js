import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    article: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Article",
      required: true,
    },

    content: {
      type: String,
      required: [true, "Comment content is required"],
      trim: true,
      minlength: [1, "Comment must not be empty"],
      maxlength: [2000, "Comment must be 2000 characters or fewer"],
    },
  },
  {
    timestamps: true,
  }
);

commentSchema.index({ article: 1, createdAt: -1 });

const Comment = mongoose.model("Comment", commentSchema);

export default Comment;
