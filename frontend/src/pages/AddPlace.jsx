import {useState, useEffect} from "react"
import {Link, useNavigate} from "react-router"
import {useAuth} from "../context/AuthContext"
import api from "../utils/api"

const AddPlace = () => {
    const {user} = useAuth()
    const navigate = useNavigate()

    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [address, setAddress] = useState("")
    const [image, setImage] = useState(null)
    const [preview, setPreview] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const myPlaces = `/${user._id}/places`

    useEffect(() => {
        if (!image) {
            setPreview("")
            return
        }

        const imageUrl = URL.createObjectURL(image)
        setPreview(imageUrl)

        return () => URL.revokeObjectURL(imageUrl)

    }, [image])

    const handleImage = (e) => {
        const file = e.target.files[0]

        if (!file) return

        setError("")

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ]

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPG, PNG and WEBP images are allowed")
            setImage(null)
            e.target.value = ""
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must not exceed 5 MB")
            setImage(null)
            e.target.value = ""
            return
        }

        setImage(file)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (loading) return

        setError("")

        if (
            !title.trim() ||
            !description.trim() ||
            !address.trim() ||
            !image
        ) {
            setError("All fields are required")
            return
        }

        const formData = new FormData()

        formData.append("title", title.trim())
        formData.append("description", description.trim())
        formData.append("address", address.trim())
        formData.append("image", image)

        try {
            setLoading(true)

            await api.post("/places", formData)

            navigate(myPlaces, {replace: true})

        } catch (error) {
            setError(
                error.response?.data?.msg ||
                error.response?.data?.message ||
                "Unable to add place"
            )

        } finally {
            setLoading(false)
        }
    }

    const inputStyle =
        "w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black"

    return (
        <main className="max-w-2xl mx-auto px-5 py-10">

            <Link
                to={myPlaces}
                className="text-sm font-medium text-black"
            >
                ← Back to My Places
            </Link>

            <div className="bg-white border border-gray-200 rounded-xl p-6 sm:p-8 mt-5">

                <h1 className="text-2xl font-semibold text-black">
                    Add a Place
                </h1>

                <p className="text-sm text-gray-500 mt-2 mb-6">
                    Share a place worth visiting with the community.
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Image */}

                    <div>
                        <label
                            htmlFor="image"
                            className="block text-sm font-medium mb-2"
                        >
                            Place image
                        </label>

                        <label
                            htmlFor="image"
                            className="block border-2 border-dashed border-gray-300 rounded-xl overflow-hidden cursor-pointer hover:border-black"
                        >
                            {preview ? (
                                <img
                                    src={preview}
                                    alt="Place preview"
                                    className="w-full h-56 object-cover"
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-48 bg-gray-50">

                                    <svg
                                        width="36"
                                        height="36"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        className="text-gray-400"
                                    >
                                        <rect x="3" y="3" width="18" height="18" rx="2" />
                                        <circle cx="8.5" cy="8.5" r="1.5" />
                                        <path d="m21 15-5-5L5 21" />
                                    </svg>

                                    <span className="text-sm font-medium mt-3">
                                        Upload an image
                                    </span>

                                    <span className="text-xs text-gray-500 mt-2">
                                        JPG, PNG or WEBP. Maximum 5 MB.
                                    </span>

                                </div>
                            )}
                        </label>

                        <input
                            id="image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImage}
                            className="sr-only"
                            disabled={loading}
                        />

                        {preview && (
                            <p className="text-xs text-gray-500 mt-2">
                                Click the image to replace it.
                            </p>
                        )}
                    </div>

                    {/* Title */}

                    <div>
                        <label
                            htmlFor="title"
                            className="block text-sm font-medium mb-2"
                        >
                            Place title
                        </label>

                        <input
                            id="title"
                            type="text"
                            placeholder="Enter place name"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className={inputStyle}
                            disabled={loading}
                            required
                        />
                    </div>

                    {/* Description */}

                    <div>
                        <label
                            htmlFor="description"
                            className="block text-sm font-medium mb-2"
                        >
                            Description
                        </label>

                        <textarea
                            id="description"
                            placeholder="Tell others about this place..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                            className={`${inputStyle} resize-y`}
                            disabled={loading}
                            required
                        />
                    </div>

                    {/* Address */}

                    <div>
                        <label
                            htmlFor="address"
                            className="block text-sm font-medium mb-2"
                        >
                            Address
                        </label>

                        <input
                            id="address"
                            type="text"
                            placeholder="Enter the complete address"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className={inputStyle}
                            disabled={loading}
                            required
                        />

                        <p className="text-xs text-gray-500 mt-2">
                            Enter an accurate address so others can find
                            the place on Google Maps.
                        </p>
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-red-600 bg-red-50 p-3 rounded-lg"
                        >
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-3 pt-3">

                        <Link
                            to={myPlaces}
                            className="border border-gray-300 hover:bg-gray-50 px-5 py-3 rounded-lg text-sm font-medium"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-black hover:bg-neutral-800 text-white px-6 py-3 rounded-lg text-sm font-medium disabled:opacity-50"
                        >
                            {loading ? "Adding place..." : "Add Place"}
                        </button>

                    </div>

                </form>

            </div>

        </main>
    )
}

export default AddPlace