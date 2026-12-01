import express from "express"
import mongoose from "mongoose"
import ratingModel from "../../models/Rating.js"
import placeModel from "../../models/Place.js"

const router = express.Router()

router.put("/:placeId", async (req, res) => {
    try {
        const {placeId} = req.params
        const {rating} = req.body
        const userId = req.user.userId

        if (!mongoose.isValidObjectId(placeId)) {
            return res.status(400).json({
                msg: "Invalid place ID"
            })
        }

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                msg: "Rating must be between 1 and 5"
            })
        }

        const place = await placeModel.findById(placeId)

        if (!place) {
            return res.status(404).json({
                msg: "Place not found"
            })
        }

        if (place.userId.toString() === userId) {
            return res.status(403).json({
                msg: "You cannot rate your own place"
            })
        }

        const result = await ratingModel.findOneAndUpdate(
            {userId, placeId},
            {$set: {rating}},
            {
                upsert: true,
                new: true,
                runValidators: true
            }
        )

        res.status(200).json({
            msg: "Rating saved successfully",
            rating: result
        })

    } catch (error) {
        res.status(500).json({
            msg: "Unable to save rating"
        })
    }
})

router.get("/:placeId", async (req, res) => {
    try {
        const {placeId} = req.params
        const userId = req.user.userId

        if (!mongoose.isValidObjectId(placeId)) {
            return res.status(400).json({
                msg: "Invalid place ID"
            })
        }

        const rating = await ratingModel.findOne({
            userId,
            placeId
        })

        res.status(200).json({
            rating: rating ? rating.rating : 0
        })

    } catch (error) {
        res.status(500).json({
            msg: "Unable to fetch rating"
        })
    }
})

export default router