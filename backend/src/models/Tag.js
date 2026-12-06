
import mongoose from "mongoose";

const tagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Tag name is required"],
      trim: true,
      minlength: 1,
      maxlength: 30,
    },

    slug: {
      type: String,
      required: [true, "Tag slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 100,
    },
  },
  {
    timestamps: true,
  }
);

tagSchema.index(
  { name: 1 },
  {
    unique: true,
    collation: { locale: "en", strength: 2 },
  }
);

const Tag = mongoose.model("Tag", tagSchema);

export default Tag;
