import {useState, useEffect} from "react"
import {useNavigate, useLocation} from "react-router"
import {useAuth} from "../context/AuthContext"
import api from "../utils/api"

const StarRating = ({
    placeId,
    ownerId,
    averageRating = 0,
    totalRatings = 0,
    onRatingChange
}) => {
    const {user, isAuthenticated} = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const [rating, setRating] = useState(0)
    const [hover, setHover] = useState(0)
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(false)
    const [error, setError] = useState("")

    const isOwner = user?._id === ownerId

    useEffect(() => {
        setRating(0)
        setError("")
        setFetching(false)

        if (!isAuthenticated || isOwner) return

        const controller = new AbortController()

        const getRating = async () => {
            try {
                setFetching(true)

                const res = await api.get(`/ratings/${placeId}`, {
                    signal: controller.signal
                })

                setRating(res.data.rating)

            } catch (error) {
                if (error.code === "ERR_CANCELED") return

                setError("Unable to load your rating")

            } finally {
                if (!controller.signal.aborted) {
                    setFetching(false)
                }
            }
        }

        getRating()

        return () => controller.abort()

    }, [placeId, user?._id, isAuthenticated, isOwner])

    const handleRating = async (value) => {
        if (!isAuthenticated) {
            navigate("/login", {
                state: {from: location.pathname}
            })
            return
        }

        if (isOwner || loading || fetching) return

        try {
            setLoading(true)
            setError("")

            await api.put(`/ratings/${placeId}`, {
                rating: value
            })

            setRating(value)

            if (onRatingChange) {
                await onRatingChange()
            }

        } catch (error) {
            setError(
                error.response?.data?.msg ||
                error.response?.data?.message ||
                "Unable to update rating"
            )

        } finally {
            setLoading(false)
            setHover(0)
        }
    }

    return (
        <div className="space-y-3">

            {/* Community Rating */}

            <div className="flex items-center gap-2">

                <span className="text-yellow-500 text-xl">
                    ★
                </span>

                <span className="font-semibold text-gray-900">
                    {Number(averageRating).toFixed(1)}
                </span>

                <span className="text-sm text-gray-500">
                    ({totalRatings} {totalRatings === 1 ? "rating" : "ratings"})
                </span>

            </div>

            {/* Personal Rating */}

            {!isOwner && (
                <div>

                    <p className="text-sm text-gray-500 mb-1">
                        {rating ? "Your rating" : "Rate this place"}
                    </p>

                    <div
                        className="flex items-center gap-1"
                        onMouseLeave={() => setHover(0)}
                    >

                        {[1, 2, 3, 4, 5].map((star) => (

                            <button
                                key={star}
                                type="button"
                                aria-label={`Rate ${star} out of 5 stars`}
                                aria-pressed={rating === star}
                                disabled={loading || fetching}
                                onMouseEnter={() => setHover(star)}
                                onClick={() => handleRating(star)}
                                className={`text-2xl cursor-pointer transition-colors disabled:cursor-not-allowed ${
                                    star <= (hover || rating)
                                        ? "text-yellow-500"
                                        : "text-gray-300"
                                }`}
                            >
                                ★
                            </button>

                        ))}

                    </div>

                    {!isAuthenticated && (
                        <p className="text-xs text-gray-400 mt-1">
                            Login to rate this place
                        </p>
                    )}

                    {fetching && (
                        <p className="text-xs text-gray-500">
                            Loading rating...
                        </p>
                    )}

                    {loading && (
                        <p className="text-xs text-gray-500">
                            Saving rating...
                        </p>
                    )}

                </div>
            )}

            {error && (
                <p role="alert" className="text-xs text-red-600">
                    {error}
                </p>
            )}

        </div>
    )
}

export default StarRating