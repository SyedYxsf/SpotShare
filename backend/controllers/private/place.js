import express from "express"
import mongoose from "mongoose"
import placeModel from "../../models/Place.js"
import ratingModel from "../../models/Rating.js"
import upload from "../../middleware/upload.js"
import uploadImage from "../../utils/uploadImage.js"
import deleteImage from "../../utils/deleteImage.js"

const router = express.Router()

// Add place
router.post("/", upload.single("image"), async (req, res) => {
    let image = null

    try {
        const {title, description, address} = req.body

        if (
            !title?.trim() ||
            !description?.trim() ||
            !address?.trim() ||
            !req.file
        ) {
            return res.status(400).json({
                msg: "All fields are required"
            })
        }

        const result = await uploadImage(
            req.file.buffer,
            "places"
        )

        image = result.secure_url

        const place = await placeModel.create({
            userId: req.user.userId,
            title: title.trim(),
            description: description.trim(),
            address: address.trim(),
            image
        })

        return res.status(201).json({
            msg: "Place added successfully",
            place
        })

    } catch (error) {
        if (image) {
            await deleteImage(image)
        }

        console.error("Add place error:", error.message)

        return res.status(500).json({
            msg: "Unable to add place"
        })
    }
})

// Edit place
router.patch("/:placeId", async (req, res) => {
    try {
        const {placeId} = req.params
        const {title, description, address} = req.body

        if (!mongoose.isValidObjectId(placeId)) {
            return res.status(400).json({
                msg: "Invalid place ID"
            })
        }

        if (
            !title?.trim() ||
            !description?.trim() ||
            !address?.trim()
        ) {
            return res.status(400).json({
                msg: "All fields are required"
            })
        }

        const place = await placeModel.findById(placeId)

        if (!place) {
            return res.status(404).json({
                msg: "Place not found"
            })
        }

        if (place.userId.toString() !== req.user.userId) {
            return res.status(403).json({
                msg: "You cannot edit this place"
            })
        }

        place.title = title.trim()
        place.description = description.trim()
        place.address = address.trim()

        await place.save()

        return res.status(200).json({
            msg: "Place updated successfully",
            place
        })

    } catch (error) {
        console.error("Edit place error:", error.message)

        return res.status(error.name === "ValidationError" ? 400 : 500).json({
            msg: "Unable to update place"
        })
    }
})

// Delete place
router.delete("/:placeId", async (req, res) => {
    try {
        const {placeId} = req.params

        if (!mongoose.isValidObjectId(placeId)) {
            return res.status(400).json({
                msg: "Invalid place ID"
            })
        }

        const place = await placeModel.findById(placeId)

        if (!place) {
            return res.status(404).json({
                msg: "Place not found"
            })
        }

        if (place.userId.toString() !== req.user.userId) {
            return res.status(403).json({
                msg: "You cannot delete this place"
            })
        }

        await place.deleteOne()

        await ratingModel.deleteMany({placeId})

        await deleteImage(place.image)

        return res.status(200).json({
            msg: "Place deleted successfully"
        })

    } catch (error) {
        console.error("Delete place error:", error.message)

        return res.status(500).json({
            msg: "Unable to delete place"
        })
    }
})

export default router