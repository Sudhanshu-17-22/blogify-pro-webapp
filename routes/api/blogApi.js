const { Router } = require("express");
const router = Router();

const Blog = require("../../models/Blog");

router.get("/blogs", async (req, res) => {
    const blogs = await Blog.find();
    return res.json(blogs);
});

router.get("/blogs/:id", async (req, res) => {
    const blog = await Blog.findById(req.params.id);
    return res.json(blog);
});

router.post("/blogs", async (req, res) => {
    const { title, body } = req.body;
    const blog = await Blog.create({
        title,
        body,
        createdBy: req.user ? req.user.id : null,
    });
    return res.status(201).json(blog);
});

router.delete("/blogs/:id", async (req, res) => {
    await Blog.findByIdAndDelete(req.params.id);
    return res.json({
        message: "Blog Deleted Successfully",
    });
});

module.exports = router;

