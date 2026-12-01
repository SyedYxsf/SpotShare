import fs from "fs/promises"

const deleteImage = async (filePath) => {
    if (!filePath) return

    try {
        await fs.unlink(filePath)
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.log(error.message)
        }
    }
}

export default deleteImage