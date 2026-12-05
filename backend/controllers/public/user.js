import express from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import userModel from "../../models/User.js"
import placeModel from "../../models/Place.js"
import upload from "../../middleware/upload.js"
import uploadImage from "../../utils/uploadImage.js"
import deleteImage from "../../utils/deleteImage.js"

const router = express.Router()

// Signup
router.post("/signup", upload.single("profileImage"), async (req, res) => {
    let profileImage = null

    try {
        const {name, email, password} = req.body

        if (!name?.trim() || !email?.trim() || !password || !req.file) {
            return res.status(400).json({
                msg: "All fields are required"
            })
        }

        if (password.length < 6) {
            return res.status(400).json({
                msg: "Password must contain at least 6 characters"
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const existingUser = await userModel.findOne({
            email: normalizedEmail
        })

        if (existingUser) {
            return res.status(409).json({
                msg: "Email already registered"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const result = await uploadImage(
            req.file.buffer,
            "profiles"
        )

        profileImage = result.secure_url

        const user = await userModel.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            profileImage
        })

        return res.status(201).json({
            msg: "User registered successfully",
            userId: user._id
        })

    } catch (error) {
        if (profileImage) {
            await deleteImage(profileImage)
        }

        console.error("Signup error:", error.message)

        if (error.code === 11000) {
            return res.status(409).json({
                msg: "Email already registered"
            })
        }

        return res.status(500).json({
            msg: "Unable to register user"
        })
    }
})

// Login
router.post("/login", async (req, res) => {
    try {
        const {email, password} = req.body

        if (!email || !password) {
            return res.status(400).json({
                msg: "Email and password are required"
            })
        }

        const user = await userModel.findOne({
            email: email.trim().toLowerCase()
        }).select("+password")

        if (!user) {
            return res.status(401).json({
                msg: "Invalid email or password"
            })
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        )

        if (!isMatch) {
            return res.status(401).json({
                msg: "Invalid email or password"
            })
        }

        const token = jwt.sign(
            {userId: user._id},
            process.env.JWT_SECRET,
            {expiresIn: "7d"}
        )

        return res.status(200).json({
            msg: "Login successful",
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                profileImage: user.profileImage
            }
        })

    } catch (error) {
        console.error("Login error:", error.message)

        return res.status(500).json({
            msg: "Unable to login"
        })
    }
})

// Get all users
router.get("/", async (req, res) => {
    try {
        const users = await userModel.find()
            .select("name profileImage")
            .lean()

        const usersWithPlaces = await Promise.all(
            users.map(async (user) => {
                const placesCount = await placeModel.countDocuments({
                    userId: user._id
                })

                return {
                    ...user,
                    placesCount
                }
            })
        )

        return res.status(200).json(usersWithPlaces)

    } catch (error) {
        console.error("Get users error:", error.message)

        return res.status(500).json({
            msg: "Something went wrong"
        })
    }
})

export default router