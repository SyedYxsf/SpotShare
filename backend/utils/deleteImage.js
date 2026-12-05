import cloudinary from "../config/cloudinary.js"

const deleteImage = async (imageUrl) => {
    if (!imageUrl) return

    try {
        const url = new URL(imageUrl)

        if (url.hostname !== "res.cloudinary.com") return

        const imagePath = url.pathname.split("/upload/")[1]

        if (!imagePath) return

        const publicId = decodeURIComponent(imagePath)
            .replace(/^v\d+\//, "")
            .replace(/\.[^/.]+$/, "")

        if (!publicId.startsWith("spotshare/")) return

        await cloudinary.uploader.destroy(publicId, {
            resource_type: "image",
            invalidate: true
        })

    } catch (error) {
        console.error("Image deletion error:", error.message)
    }
}

export default deleteImage