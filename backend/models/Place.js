import mongoose from "mongoose"

const placeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    image: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true,
        trim: true
    }
}, {timestamps: true})

placeSchema.index({userId: 1})

const placeModel = mongoose.model("places", placeSchema)

export default placeModel