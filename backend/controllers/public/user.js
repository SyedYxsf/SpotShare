import express from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import userModel from "../../models/User.js"
import placeModel from "../../models/Place.js"
import upload from "../../middleware/upload.js"
import deleteImage from "../../utils/deleteImage.js"

const router = express.Router()

// Signup
router.post("/signup", upload.single("profileImage"), async (req, res) => {
    try {
        const {name, email, password} = req.body

        if (!name || !email || !password || !req.file) {
            await deleteImage(req.file?.path)

            return res.status(400).json({
                msg: "All fields are required"
            })
        }

        const existingUser = await userModel.findOne({email})

        if (existingUser) {
            await deleteImage(req.file.path)

            return res.status(409).json({
                msg: "User already exists"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const profileImage = `/uploads/profiles/${req.file.filename}`

        const user = await userModel.create({
            name,
            email,
            password: hashedPassword,
            profileImage
        })

        res.status(201).json({
            msg: "User registered successfully",
            userId: user._id
        })

    } catch (error) {
        await deleteImage(req.file?.path)
        
        res.status(error.code === 11000 ? 409 : 500).json({
            msg: error.code === 11000
                ? "User already exists"
                : "Unable to register user"
        })
    }
})

// Login
router.post("/login", async (req, res) => {
    try {
        const {email, password} = req.body

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            })
        }

        const user = await userModel
            .findOne({email})
            .select("+password")

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            })
        }

        const token = jwt.sign(
            {userId: user._id},
            process.env.JWT_SECRET,
            {expiresIn: "7d"}
        )

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                profileImage: user.profileImage
            }
        })

    } catch (error) {
        console.log(error);
        
        res.status(500).json({
            message: "Something went wrong"
        })
    }
})

router.get("/", async (req, res) => {
    try {
        const users = await userModel.find()
            .select("name profileImage")

        const result = await Promise.all(
            users.map(async (user) => {
                const placesCount = await placeModel.countDocuments({
                    userId: user._id
                })

                return {
                    _id: user._id,
                    name: user.name,
                    profileImage: user.profileImage,
                    placesCount
                }
            })
        )

        res.status(200).json(result)

    } catch (error) {
        res.status(500).json({
            msg: "Something went wrong"
        })
    }
})

export default router