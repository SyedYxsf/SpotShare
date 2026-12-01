import express from "express"
import path from "path"
import userModel from "../../models/User.js"
import upload from "../../middleware/upload.js"
import deleteImage from "../../utils/deleteImage.js"

const router = express.Router()

router.patch("/profile", upload.single("profileImage"), async (req, res) => {
    try {
        const {name} = req.body

        if (typeof name !== "string" || !name.trim()) {
            await deleteImage(req.file?.path)

            return res.status(400).json({
                msg: "Name is required"
            })
        }

        const user = await userModel.findById(req.user.userId)

        if (!user) {
            await deleteImage(req.file?.path)

            return res.status(404).json({
                msg: "User not found"
            })
        }

        const oldImage = user.profileImage

        user.name = name.trim()

        if (req.file) {
            user.profileImage = `/uploads/profiles/${req.file.filename}`
        }

        await user.save()

        if (req.file && oldImage?.startsWith("/uploads/profiles/")) {
            await deleteImage(
                path.join("uploads", "profiles", path.basename(oldImage))
            )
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
        await deleteImage(req.file?.path)

        return res.status(500).json({
            msg: "Unable to update profile"
        })
    }
})

export default router