const { Router } = require("express");
const User = require("../models/user");
const { createTokenForUser } = require("../services/authentication");

const router = Router();

router.get("/signin", (req, res) => {
    return res.render("signin");
});

router.get("/signup", (req, res) => {
    return res.render("signup");
});


router.post("/signin", async (req, res) => {
    const { email, password } = req.body;

    try {
        const token = await User.matchedPasswordAndGenerateToken(email, password);

        return res.cookie("token", token).redirect("/");
    } 
    catch (error) {
        console.log(error);
        return res.render("signin", {
            error: error.message,
        });
    }
});

router.get("/logout", (req, res) => {
    res.clearCookie("token").redirect("/");
})

router.post("/signup", async (req, res) => {
    console.log(req.body);

   const { fullname, email, password } = req.body;

    await User.create({
        fullname,
        email,
        password,
    });
    return res.redirect("/");
});

router.get("/profile", async (req, res) => {

    const user = await User.findById(req.user.id);

    res.render("profile", {
        user,
    });

});

module.exports = router;

