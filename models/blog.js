const { Schema, model, Types } = require("mongoose");

const blogSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    coverImageURL: {
      type: String,
      default: "/images/default.png",
    },
    tags: [String],
    views: {
      type: Number,
      default: 0,
    },
    likes: [
      {
        type: Types.ObjectId,
        ref: "user",
      },
    ],
    createdBy: {
      type: Types.ObjectId,
      ref: "user",
    },
  },
  { timestamps: true }
);

const Blog = model("Blog", blogSchema);

module.exports = Blog;