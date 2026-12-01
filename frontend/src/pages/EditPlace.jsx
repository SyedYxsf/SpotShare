import {useState, useEffect} from "react"
import {Link, useParams, useNavigate} from "react-router"
import {useAuth} from "../context/AuthContext"
import api, {getImageUrl} from "../utils/api"

const EditPlace = () => {
    const {placeId} = useParams()
    const {user} = useAuth()
    const navigate = useNavigate()

    const [place, setPlace] = useState(null)
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [address, setAddress] = useState("")
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState("")
    const [fetchError, setFetchError] = useState("")

    const myPlaces = `/${user._id}/places`

    // Fetch existing place details

    useEffect(() => {
        const controller = new AbortController()

        const getPlace = async () => {
            try {
                setLoading(true)
                setFetchError("")
                setPlace(null)

                const res = await api.get(`/places/${placeId}`, {
                    signal: controller.signal
                })

                if (res.data.userId !== user._id) {
                    setFetchError("You cannot edit this place")
                    return
                }

                setPlace(res.data)
                setTitle(res.data.title)
                setDescription(res.data.description)
                setAddress(res.data.address)

            } catch (error) {
                if (error.code === "ERR_CANCELED") return

                setFetchError(
                    error.response?.data?.msg ||
                    error.response?.data?.message ||
                    "Unable to load place"
                )

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        getPlace()

        return () => controller.abort()

    }, [placeId, user._id])

    // Update place

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (saving) return

        setError("")

        if (
            !title.trim() ||
            !description.trim() ||
            !address.trim()
        ) {
            setError("All fields are required")
            return
        }

        try {
            setSaving(true)

            await api.patch(`/places/${placeId}`, {
                title: title.trim(),
                description: description.trim(),
                address: address.trim()
            })

            navigate(myPlaces, {replace: true})

        } catch (error) {
            setError(
                error.response?.data?.msg ||
                error.response?.data?.message ||
                "Unable to update place"
            )

        } finally {
            setSaving(false)
        }
    }

    // Loading state

    if (loading) {
        return (
            <div
                className="flex justify-center py-24"
                role="status"
            >
                <div className="w-8 h-8 border-4 border-gray-200 border-t-black rounded-full animate-spin">
                </div>

                <span className="sr-only">
                    Loading place
                </span>
            </div>
        )
    }

    // Error or unauthorized access

    if (fetchError || !place) {
        return (
            <div className="text-center py-24 px-5">

                <h2 className="text-xl font-semibold text-black">
                    {fetchError || "Place not found"}
                </h2>

                <Link
                    to={myPlaces}
                    className="inline-block mt-5 text-black font-medium underline"
                >
                    Back to My Places
                </Link>

            </div>
        )
    }

    const hasChanges =
        title.trim() !== place.title ||
        description.trim() !== place.description ||
        address.trim() !== place.address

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
                    Edit Place
                </h1>

                <p className="text-sm text-gray-500 mt-2 mb-6">
                    Update your place title, description and address.
                </p>

                {/* Existing Image */}

                <img
                    src={getImageUrl(place.image)}
                    alt={place.title}
                    className="w-full h-56 object-cover rounded-lg bg-gray-100 mb-6"
                />

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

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
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className={inputStyle}
                            disabled={saving}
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
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={5}
                            className={`${inputStyle} resize-y`}
                            disabled={saving}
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
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Enter the complete address"
                            className={inputStyle}
                            disabled={saving}
                            required
                        />

                        <p className="text-xs text-gray-500 mt-2">
                            Google Maps will use the updated address.
                        </p>
                    </div>

                    <p className="text-xs text-gray-500">
                        Place image cannot be changed.
                    </p>

                    {/* Error Message */}

                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-red-600 bg-red-50 p-3 rounded-lg"
                        >
                            {error}
                        </p>
                    )}

                    {/* Buttons */}

                    <div className="flex justify-end gap-3 pt-3">

                        <Link
                            to={myPlaces}
                            className="border border-gray-300 hover:bg-gray-50 px-5 py-3 rounded-lg text-sm font-medium"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={saving || !hasChanges}
                            className="bg-black hover:bg-neutral-800 text-white px-6 py-3 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>

                    </div>

                </form>

            </div>

        </main>
    )
}

export default EditPlace