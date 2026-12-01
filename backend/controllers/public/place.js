import express from "express"
import mongoose from "mongoose"
import placeModel from "../../models/Place.js"

const router = express.Router()

router.get("/user/:userId", async (req, res) => {
    try {
        const {userId} = req.params

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({
                msg: "Invalid user ID"
            })
        }

        const places = await placeModel.aggregate([
            {
                $match: {
                    userId: new mongoose.Types.ObjectId(userId)
                }
            },
            {
                $lookup: {
                    from: "ratings",
                    localField: "_id",
                    foreignField: "placeId",
                    as: "ratings"
                }
            },
            {
                $addFields: {
                    averageRating: {
                        $round: [
                            {$ifNull: [{$avg: "$ratings.rating"}, 0]},
                            1
                        ]
                    },
                    totalRatings: {
                        $size: "$ratings"
                    }
                }
            },
            {
                $project: {
                    ratings: 0
                }
            },
            {
                $sort: {
                    createdAt: -1
                }
            }
        ])

        res.status(200).json(places)

    } catch (error) {
        res.status(500).json({
            msg: "Unable to fetch places"
        })
    }
})

router.get("/:placeId", async (req, res) => {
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

        res.status(200).json(place)

    } catch (error) {
        res.status(500).json({
            msg: "Unable to fetch place"
        })
    }
})

export default router