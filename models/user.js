const {createHmac, randomBytes} = require('crypto');
const { Schema, model, Types } = require("mongoose");
const {createTokenForUser} = require("../services/authentication");

const userSchema = new Schema(
    {
        fullname: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        salt: {
            type: String,
        },
        password: {
            type: String,
            required: true,
        },
        ProfileImageURL: {
            type: String,
            default: "/images/default.png",
        },
        role: {
            type: String,
            enum: ["USER", "ADMIN"],
            default: "USER",
        },
        bio:{
            type:String,
            default:"",
        },
        github:{
            type:String,
            default:"",
        },

        linkedin:{
            type:String,
            default:"",
        },
        bookmarks: [
            {
                type: Types.ObjectId,
                ref: "blog",
            },
        ],
    },
    { timestamps: true }
);

userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }

    const salt = randomBytes(16).toString("hex");
    const hashedPassword = createHmac("sha256", salt)
        .update(this.password)
        .digest("hex");

    this.salt = salt;
    this.password = hashedPassword;
});

userSchema.static("matchedPasswordAndGenerateToken", async function (email, password) {
    const user = await this.findOne({ email });

    if (!user)
        throw new Error("Incorrect Email or Password");

    const userProvidedHash = createHmac("sha256", user.salt)
        .update(password)
        .digest("hex");

    if (user.password !== userProvidedHash)
        throw new Error("Incorrect Email or Password");

    const token = createTokenForUser(user);
    return token;
});

const user = model("user", userSchema);

module.exports = user;

