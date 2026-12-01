import mongoose from "mongoose"

const ratingSchema = new mongoose.Schema(
{
    userId: 
    {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    placeId: 
    {
        type: mongoose.Schema.Types.ObjectId,
        ref: "places",
        required: true
    },
    rating: 
    {
        type: Number,
        required: true,
        min: 1,
        max: 5,
        validate: Number.isInteger
    }
}, {timestamps: true}
)

ratingSchema.index({userId: 1, placeId: 1}, {unique: true})

ratingSchema.index({placeId: 1})

const ratingModel = mongoose.model("ratings", ratingSchema)

export default ratingModel