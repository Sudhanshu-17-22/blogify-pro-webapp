require("dotenv").config();

const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const userRoute = require("./routes/user");
const blogRoute = require("./routes/blog");
const blogApiRoute = require("./routes/api/blogApi");

const blog = require("./models/Blog");
const User = require("./models/user");
const Comment = require("./models/Comment");

const {checkForUserAuthentication} = require("./middlewares/authentication");

const app = express();
const PORT = 5000;

mongoose.connect(process.env.MONGO_URL, {
  serverSelectionTimeoutMS: 10000,
})
.then(() => {
  console.log("MongoDB Connected Successfully");

  app.listen(PORT, () => {
    console.log(`Server has started at PORT: ${PORT}`);
  });
})
.catch((err) => {
  console.error("FULL ERROR:");
  console.error(err);
});

app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

app.use(express.urlencoded({extended: false}));
app.use(express.json());
app.use(cookieParser());
app.use(checkForUserAuthentication("token"));
app.use(express.static(path.resolve("./public")));

app.get("/", async (req, res) => {
    const allBlogs = await blog.find({})
    res.render("home", {
        user: req.user,
        blogs: allBlogs,
    })
});

app.get("/search", async (req, res) => {
    const query = req.query.q;
    const blogs = await blog.find({
        title: {
            $regex: query,
            $options: "i",
        },
    });
    res.render("home", {
        blogs,
        user: req.user,
    });
});

app.get("/admin", async (req, res) => {
    const totalUsers = await User.countDocuments();
    const totalBlogs = await blog.countDocuments();
    const totalComments = await Comment.countDocuments();
    res.render("admin", {
        user: req.user,
        totalUsers,
        totalBlogs,
        totalComments,
    });
});

app.use("/user", userRoute);
app.use("/blog", blogRoute);
app.use("/api", blogApiRoute);


