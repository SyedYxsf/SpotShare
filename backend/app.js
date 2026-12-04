import "dotenv/config"
import express from "express"
import cors from "cors"

import "./config/database.js"

import userRoutes from "./controllers/public/user.js"
import publicPlaceRoutes from "./controllers/public/place.js"
import privatePlaceRoutes from "./controllers/private/place.js"
import ratingRoutes from "./controllers/private/rating.js"
import privateUserRoutes from "./controllers/private/user.js"

import auth from "./middleware/auth.js"

const app = express()

app.use(express.json())
app.use(cors())
app.use("/uploads", express.static("uploads"))

const port = process.env.PORT || 5000

app.get("/health", (req, res) => {
    res.status(200).json({
        msg: "APIs are running"
    })
})

// Public routes
app.use("/api/users", userRoutes)
app.use("/api/places", publicPlaceRoutes)

// Private routes
app.use("/api/places", auth, privatePlaceRoutes)
app.use("/api/ratings", auth, ratingRoutes)
app.use("/api/users", auth, privateUserRoutes)

// Error handling
app.use((error, req, res, next) => {
    console.log(error.message)

    res.status(error.name === "MulterError" ? 400 : 500).json({
        msg: error.name === "MulterError"
            ? error.message
            : "Something went wrong"
    })
})

app.listen(port , "0.0.0.0", () => {
    console.log(`Server is running on port ${port}`)
})