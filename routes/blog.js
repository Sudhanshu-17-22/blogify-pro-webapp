const { Router } = require("express");
const multer = require("multer");
const path = require("path");

const router = Router();

const Blog = require("../models/Blog");
const Comment = require("../models/Comment");
const User = require("../models/user");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.resolve("./public/images/uploads"));
  },
  filename: function (req, file, cb) {
    const fileName = `${Date.now()}-${file.originalname}`;
    cb(null, fileName);
  },
});

const upload = multer({ storage });

router.get("/add-new", (req, res) => {
  return res.render("addBlog", {
    user: req.user,
  });
});

router.get("/:id", async (req, res) => {
  const blog = await Blog.findById(req.params.id).populate("createdBy");
  console.log(blog);
  console.log(blog.createdBy);
  blog.views++;
  await blog.save();
  console.log(blog.createdBy);

  const comments = await Comment.find({blogId: req.params.id}).populate("createdBy");
  console.log("comments", comments);
  return res.render("blog", {
    user: req.user,
    blog,
    comments,
  });
});

router.post("/comment/:blogId", async (req, res) => {
  await Comment.create({
    content: req.body.content,
    blogId: req.params.blogId,
    createdBy: req.user.id,
  });
  return res.redirect(`/blog/${req.params.blogId}`);
});

router.post("/", upload.single("coverImage"), async (req, res) => {
  try {
    console.log("REQ USER =", req.user);

    if (!req.user) {
      return res.status(401).send("You must login first");
    }

    const { title, body } = req.body;

    const blog = await Blog.create({
      title,
      body,
      createdBy: req.user.id,
      coverImageURL: req.file
        ? `/images/uploads/${req.file.filename}`
        : "/images/default.png",
    });

    console.log("CREATED BLOG =", blog);

    return res.redirect("/");
  } catch (error) {
    console.error(error);
    return res.status(500).send(error.message);
  }
});

router.get("/edit/:id", async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  return res.render("editBlog", {
    user: req.user,
    blog,
  });
});
router.post("/edit/:id", async (req, res) => {
  const { title, body } = req.body;
  await Blog.findByIdAndUpdate(req.params.id, {
    title,
    body,
  });
  return res.redirect(`/blog/${req.params.id}`);
});

router.post("/delete/:id", async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (blog.createdBy.toString() !== req.user.id) {
    return res.status(403).send("Unauthorized");
  }
  await Blog.findByIdAndDelete(req.params.id);
  return res.redirect("/");
});

router.post("/like/:id", async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog.likes.includes(req.user.id)) {
    blog.likes.push(req.user.id);
    await blog.save();
  }
  return res.redirect(`/blog/${req.params.id}`);
});

router.post("/bookmark/:id", async (req, res) => {
  const user = await User.findById(req.user.id);
    if (!user.bookmarks.includes(req.params.id)) {
      user.bookmarks.push(req.params.id);
      await user.save();
    }
  return res.redirect(`/blog/${req.params.id}`);
});

module.exports = router;

