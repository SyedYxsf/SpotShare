import {useState, useEffect} from "react"
import {Link, useNavigate} from "react-router"
import {useAuth} from "../context/AuthContext"
import api, {getImageUrl} from "../utils/api"

const EditProfile = () => {
    const {user, updateUser} = useAuth()
    const navigate = useNavigate()

    const [name, setName] = useState(user.name)
    const [image, setImage] = useState(null)
    const [preview, setPreview] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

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
            e.target.value = ""
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image must not exceed 5 MB")
            e.target.value = ""
            return
        }

        setImage(file)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (loading) return

        setError("")

        if (!name.trim()) {
            setError("Name is required")
            return
        }

        const formData = new FormData()

        formData.append("name", name.trim())

        if (image) {
            formData.append("profileImage", image)
        }

        try {
            setLoading(true)

            const res = await api.patch(
                "/users/profile",
                formData
            )

            updateUser(res.data.user)

            navigate(`/${user._id}/places`, {
                replace: true
            })

        } catch (error) {
            setError(
                error.response?.data?.msg ||
                error.response?.data?.message ||
                "Unable to update profile"
            )

        } finally {
            setLoading(false)
        }
    }

    const hasChanges =
        name.trim() !== user.name || image !== null

    return (
        <main className="max-w-lg mx-auto px-5 py-10">

            <Link
                to={`/${user._id}/places`}
                className="text-sm font-medium text-black"
            >
                ← Back to My Places
            </Link>

            <div className="bg-white border border-gray-200 rounded-xl p-6 sm:p-8 mt-5">

                <h1 className="text-2xl font-semibold">
                    Edit Profile
                </h1>

                <p className="text-sm text-gray-500 mt-2 mb-6">
                    Update your name and profile picture.
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">

                    <div className="flex flex-col items-center gap-3">

                        <img
                            src={preview || getImageUrl(user.profileImage)}
                            alt="Profile"
                            className="w-28 h-28 rounded-full object-cover bg-gray-100"
                        />

                        <label className="text-sm font-medium cursor-pointer underline">

                            Change profile picture

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleImage}
                                disabled={loading}
                                className="sr-only"
                            />

                        </label>

                        <p className="text-xs text-gray-500">
                            JPG, PNG or WEBP. Maximum 5 MB.
                        </p>

                        {image && (
                            <button
                                type="button"
                                onClick={() => setImage(null)}
                                disabled={loading}
                                className="text-xs text-gray-500 underline"
                            >
                                Remove selected image
                            </button>
                        )}

                    </div>

                    <div>
                        <label
                            htmlFor="name"
                            className="block text-sm font-medium mb-2"
                        >
                            Full name
                        </label>

                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black"
                            required
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm font-medium mb-2"
                        >
                            Email
                        </label>

                        <input
                            id="email"
                            type="email"
                            value={user.email}
                            disabled
                            className="w-full border border-gray-200 rounded-lg px-4 py-3 bg-gray-50 text-gray-500"
                        />

                        <p className="text-xs text-gray-500 mt-2">
                            Email cannot be changed.
                        </p>
                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-3">

                        <Link
                            to={`/${user._id}/places`}
                            className="border border-gray-300 px-5 py-3 rounded-lg text-sm"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={loading || !hasChanges}
                            className="bg-black text-white px-5 py-3 rounded-lg text-sm font-medium disabled:opacity-50"
                        >
                            {loading ? "Saving..." : "Save Changes"}
                        </button>

                    </div>

                </form>

            </div>

        </main>
    )
}

export default EditProfile