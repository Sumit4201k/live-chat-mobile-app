import bcrypt from "bcryptjs";
import { sendWelcomeemail } from "../emails/emailHandler.js";
import cloudinary from "../lib/cloudinary.js";
import { ENV } from "../lib/env.js";
import { generateToken } from "../lib/utils.js";
import User from "../models/User.model.js";

const escapeRegExp = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const normalizeEmail = (value) => value?.trim().toLowerCase();

const findUserByEmail = (email) => {
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail) {
        return null;
    }

    return User.findOne({
        Email: { $regex: new RegExp(`^${escapeRegExp(normalizedEmail)}$`, "i") },
    });
};

const buildAuthResponse = (user, token) => ({
    user,
    token,
    ...user,
});

export const signUp = async (req, res) => {
    const { Fullname, Email, Password } = req.body;

    try {
        const normalizedEmail = normalizeEmail(Email);

        if (!Fullname?.trim()) {
            return res.status(400).json({ message: "Fullname is required" });
        }

        if (!normalizedEmail) {
            return res.status(400).json({ message: "Email is required" });
        }

        if (!Password?.trim()) {
            return res.status(400).json({ message: "Password is required" });
        }

        if (Password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({ message: "Invalid email format" });
        }

        const user = await findUserByEmail(normalizedEmail);
        if (user) {
            return res.status(400).json({ message: "Email already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash(Password, salt);

        const newUser = new User({
            Fullname,
            Email: normalizedEmail,
            Password: hashPassword,
        });

        const savedUser = await newUser.save();
        const token = await generateToken(savedUser._id, res);
        const userPayload = {
            _id: savedUser._id,
            Fullname: savedUser.Fullname,
            Email: savedUser.Email,
            profilePic: savedUser.profilePic,
        };

        res.status(201).json(buildAuthResponse(userPayload, token));

        try {
            await sendWelcomeemail(savedUser.Email, savedUser.Fullname, ENV.CLIENT_URL);
        } catch {
            console.log("FAILED TO SEND EMAIL IN AUTH");
        }
    } catch (error) {
        console.error("SIGNUP ERROR:", error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

export const login = async (req, res) => {
    const { Email, Password } = req.body;

    try {
        const user = await findUserByEmail(Email);

        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isPasswordcorrect = await bcrypt.compare(Password, user.Password);
        if (!isPasswordcorrect) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const token = await generateToken(user._id, res);
        const userPayload = {
            _id: user._id,
            Fullname: user.Fullname,
            Email: user.Email,
            profilePic: user.profilePic,
        };

        res.status(200).json(buildAuthResponse(userPayload, token));
    } catch (error) {
        console.error("LOGIN ERROR:", error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

export const logout = async (req, res) => {
    res.cookie("jwt", "", { maxAge: 0 });
    return res.status(200).json({ message: "logOut sucess fully" });
};

export const updateProfilePicture = async (req, res) => {
    try {
        const { profilePicture, profilePic } = req.body;
        const imageToUpload = profilePicture || profilePic;

        if (!imageToUpload) {
            return res.status(400).json({ message: "profile pic not uploaded" });
        }

        const userID = req.user._id;

        const uploadedProfilePic = await cloudinary.uploader.upload(imageToUpload, {
            folder: "live-chat/profiles",
            resource_type: "image",
            transformation: [{ width: 1024, height: 1024, crop: "limit", quality: "auto:good" }],
        });

        const user = await User.findByIdAndUpdate(
            userID,
            {
                profilePic: uploadedProfilePic.secure_url,
            },
            { new: true }
        ).select("-Password");

        res.status(200).json({ user });
    } catch (error) {
        console.error("UPDATE PROFILE ERROR:", error.message);
        res.status(500).json({ message: error.message || "error in profile pic update" });
    }
};