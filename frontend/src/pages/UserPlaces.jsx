import {useState, useEffect, useCallback} from "react"
import {useParams, Link} from "react-router"
import {useAuth} from "../context/AuthContext"
import api, {getImageUrl} from "../utils/api"
import PlaceCard from "../components/PlaceCard"

const UserPlaces = () => {
    const {userId} = useParams()
    const {user} = useAuth()

    const [profile, setProfile] = useState(null)
    const [places, setPlaces] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [retry, setRetry] = useState(0)

    const isOwner = user?._id === userId

    // Fetch places

    const getPlaces = useCallback(async (signal) => {
        const res = await api.get(`/places/user/${userId}`, {
            signal
        })

        if (!signal?.aborted) {
            setPlaces(res.data)
        }
    }, [userId])

    // Fetch profile and places

    useEffect(() => {
        const controller = new AbortController()

        const getData = async () => {
            try {
                setLoading(true)
                setError("")
                setProfile(null)
                setPlaces([])

                const res = await api.get("/users", {
                    signal: controller.signal
                })

                const selectedUser = res.data.find(
                    (item) => item._id === userId
                )

                if (!selectedUser) {
                    setError("User not found")
                    return
                }

                setProfile(selectedUser)

                await getPlaces(controller.signal)

            } catch (error) {
                if (error.code === "ERR_CANCELED") return

                setError(
                    error.response?.data?.msg ||
                    error.response?.data?.message ||
                    "Unable to load places"
                )

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        getData()

        return () => controller.abort()

    }, [userId, getPlaces, retry])

    // Remove deleted place from state

    const handleDelete = (placeId) => {
        setPlaces((previous) =>
            previous.filter((place) => place._id !== placeId)
        )
    }

    // Loading state

    if (loading) {
        return (
            <div className="flex justify-center py-24" role="status">

                <div className="w-8 h-8 border-4 border-gray-200 border-t-green-700 rounded-full animate-spin">
                </div>

                <span className="sr-only">Loading places</span>

            </div>
        )
    }

    // Error state

    if (error) {
        return (
            <div className="text-center py-24 px-5">

                <h2 className="text-xl font-semibold text-gray-900">
                    {error}
                </h2>

                <div className="flex justify-center gap-4 mt-5">

                    <Link
                        to="/"
                        className="border border-gray-300 px-4 py-2 rounded-lg"
                    >
                        Back to Users
                    </Link>

                    <button
                        onClick={() => setRetry((previous) => previous + 1)}
                        className="bg-green-700 text-white px-4 py-2 rounded-lg cursor-pointer"
                    >
                        Try again
                    </button>

                </div>

            </div>
        )
    }

    return (
        <main className="max-w-6xl mx-auto px-5 py-8">

            {/* Back Navigation */}

            <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm text-green-700 font-medium mb-6"
            >
                ← Back to Users
            </Link>

            {/* User Profile */}

            <section className="bg-white border border-gray-200 rounded-xl p-6 mb-8">

                <div className="flex flex-wrap items-center gap-5">

                    <img
                        src={getImageUrl(profile?.profileImage)}
                        alt={profile?.name}
                        className="w-20 h-20 rounded-full object-cover bg-gray-100"
                    />

                    <div className="flex-1 min-w-0">

                        <h1 className="text-2xl font-semibold text-gray-900 break-words">
                            {isOwner ? "My Places" : profile?.name}
                        </h1>

                        <p className="text-sm text-gray-500 mt-1">
                            {places.length} {places.length === 1 ? "place" : "places"} shared
                        </p>

                    </div>

                    {isOwner && (
                        <Link
                            to="/places/new"
                            className="bg-green-700 hover:bg-green-800 text-white px-5 py-3 rounded-lg text-sm font-medium"
                        >
                            + Add Place
                        </Link>
                    )}

                </div>

            </section>

            {/* Section Heading */}

            <h2 className="text-xl font-semibold text-gray-900 mb-5">
                Shared Places
            </h2>

            {/* Empty State */}

            {places.length === 0 ? (

                <div className="border border-dashed border-gray-300 rounded-xl text-center py-20 px-5">

                    <svg
                        width="48"
                        height="48"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="mx-auto text-gray-400 mb-4"
                    >
                        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                        <circle cx="12" cy="10" r="3" />
                    </svg>

                    <h3 className="text-lg font-medium text-gray-800">
                        No places shared yet
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                        {isOwner
                            ? "Share your first favourite place with the community."
                            : "This user has not shared any places yet."
                        }
                    </p>

                    {isOwner && (
                        <Link
                            to="/places/new"
                            className="inline-block mt-5 bg-green-700 text-white px-5 py-2 rounded-lg text-sm"
                        >
                            Add your first place
                        </Link>
                    )}

                </div>

            ) : (

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                    {places.map((place) => (
                        <PlaceCard
                            key={place._id}
                            place={place}
                            onDelete={handleDelete}
                            onRatingChange={getPlaces}
                        />
                    ))}

                </div>

            )}

        </main>
    )
}

export default UserPlaces