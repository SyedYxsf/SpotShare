import multer from "multer"
import fs from "fs"
import path from "path"
import {randomUUID} from "crypto"

fs.mkdirSync("uploads/profiles", {recursive: true})
fs.mkdirSync("uploads/places", {recursive: true})

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (file.fieldname === "profileImage") {
            cb(null, "uploads/profiles")
        } else {
            cb(null, "uploads/places")
        }
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase()
        cb(null, randomUUID() + extension)
    }
})

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = {
            "image/jpeg": [".jpg", ".jpeg"],
            "image/png": [".png"],
            "image/webp": [".webp"]
        }

        const extension = path.extname(file.originalname).toLowerCase()

        if (allowedTypes[file.mimetype]?.includes(extension)) {
            cb(null, true)
        } else {
            cb(new Error("Only JPG, PNG and WEBP images are allowed"))
        }
    }
})

export default upload