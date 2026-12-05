import express from "express"
import userModel from "../../models/User.js"
import upload from "../../middleware/upload.js"
import uploadImage from "../../utils/uploadImage.js"
import deleteImage from "../../utils/deleteImage.js"

const router = express.Router()

// Update profile
router.patch("/profile", upload.single("profileImage"), async (req, res) => {
    let newImage = null

    try {
        const {name} = req.body

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                msg: "Name is required"
            })
        }

        const user = await userModel.findById(req.user.userId)

        if (!user) {
            return res.status(404).json({
                msg: "User not found"
            })
        }

        const oldImage = user.profileImage

        user.name = name.trim()

        if (req.file) {
            const result = await uploadImage(
                req.file.buffer,
                "profiles"
            )

            newImage = result.secure_url

            user.profileImage = newImage
        }

        await user.save()

        if (newImage) {
            await deleteImage(oldImage)
        }

        return res.status(200).json({
            msg: "Profile updated successfully",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                profileImage: user.profileImage
            }
        })

    } catch (error) {
        if (newImage) {
            await deleteImage(newImage)
        }

        console.error("Profile update error:", error.message)

        return res.status(500).json({
            msg: "Unable to update profile"
        })
    }
})

export default router