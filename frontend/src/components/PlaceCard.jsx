import {useState, useEffect, useRef} from "react"
import {Link} from "react-router"
import {useAuth} from "../context/AuthContext"
import api, {getImageUrl} from "../utils/api"
import StarRating from "./StarRating"

const PlaceCard = ({place, onDelete, onRatingChange}) => {
    const {user} = useAuth()

    const [deleting, setDeleting] = useState(false)
    const [error, setError] = useState("")

    const deleteDialog = useRef(null)
    const mapDialog = useRef(null)

    const isOwner = user?._id === place.userId

   const mapQuery = encodeURIComponent(`${place.title}, ${place.address}`)

    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`

    const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed`

    const handleDelete = async () => {
        try {
            setDeleting(true)
            setError("")

            await api.delete(`/places/${place._id}`)

            deleteDialog.current?.close()

            onDelete(place._id)

        } catch (error) {
            setError(
                error.response?.data?.msg ||
                error.response?.data?.message ||
                "Unable to delete place"
            )

        } finally {
            setDeleting(false)
        }
    }

    return (
        <article className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">

            {/* Place Image */}

            <img
                src={getImageUrl(place.image)}
                alt={place.title}
                className="w-full h-60 object-cover bg-gray-100"
                loading="lazy"
            />

            <div className="p-5 flex flex-col flex-1">

                {/* Title */}

                <h2 className="text-xl font-semibold text-gray-900 break-words">
                    {place.title}
                </h2>

                {/* Address */}

                <p className="text-sm text-gray-500 mt-2 flex items-center gap-2">
                    <span>📍</span>
                    {place.address}
                </p>

                {/* Description */}

                <p className="text-sm text-gray-700 leading-relaxed mt-4 whitespace-pre-wrap break-words">
                    {place.description}
                </p>

                {/* Rating */}

                <div className="border-t border-gray-100 mt-5 pt-4">

                    <StarRating
                        placeId={place._id}
                        ownerId={place.userId}
                        averageRating={place.averageRating}
                        totalRatings={place.totalRatings}
                        onRatingChange={onRatingChange}
                    />

                </div>

                {/* Actions */}

                <div className="flex flex-wrap items-center gap-3 pt-5 mt-auto">

                    <button
                        type="button"
                        onClick={() => mapDialog.current.showModal()}
                        className="px-4 py-2 text-sm font-medium text-green-700 border border-green-700 rounded-lg hover:bg-green-50 cursor-pointer"
                    >
                        View on Map
                    </button>

                    {isOwner && (
                        <>
                            <Link
                                to={`/places/${place._id}/edit`}
                                className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Edit
                            </Link>

                            <button
                                type="button"
                                onClick={() => {
                                    setError("")
                                    deleteDialog.current.showModal()
                                }}
                                className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                            >
                                Delete
                            </button>
                        </>
                    )}

                </div>

            </div>

            {/* Delete Confirmation */}

            <dialog
                ref={deleteDialog}
                onCancel={(e) => {
                    if (deleting) e.preventDefault()
                }}
                className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl p-6 backdrop:bg-black/50"
            >

                <h2 className="text-xl font-semibold text-gray-900">
                    Delete place?
                </h2>

                <p className="text-sm text-gray-500 mt-3">
                    Are you sure you want to delete "{place.title}"?
                    This action cannot be undone.
                </p>

                {error && (
                    <p role="alert" className="text-sm text-red-600 mt-4">
                        {error}
                    </p>
                )}

                <div className="flex justify-end gap-3 mt-6">

                    <button
                        type="button"
                        disabled={deleting}
                        onClick={() => deleteDialog.current.close()}
                        className="px-4 py-2 text-sm border border-gray-300 rounded-lg cursor-pointer disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={deleting}
                        className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg cursor-pointer disabled:opacity-50"
                    >
                        {deleting ? "Deleting..." : "Delete"}
                    </button>

                </div>

            </dialog>

            {/* Map Popup */}

            <MapDialog
                dialogRef={mapDialog}
                place={place}
                mapsUrl={mapsUrl}
                mapEmbedUrl={mapEmbedUrl}
            />

        </article>
    )
}

const MapDialog = ({
    dialogRef,
    place,
    mapsUrl,
    mapEmbedUrl
}) => {
    const [isOpen, setIsOpen] = useState(false)

    useEffect(() => {
        const dialog = dialogRef.current

        if (!dialog) return

        const observer = new MutationObserver(() => {
            setIsOpen(dialog.open)
        })

        observer.observe(dialog, {
            attributes: true,
            attributeFilter: ["open"]
        })

        return () => observer.disconnect()

    }, [dialogRef])

    return (
        <dialog
            ref={dialogRef}
            className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-xl p-5 backdrop:bg-black/50"
        >

            <div className="flex justify-between items-center mb-4">

                <h2 className="text-xl font-semibold">
                    {place.title}
                </h2>

                <button
                    type="button"
                    aria-label="Close map"
                    onClick={() => dialogRef.current.close()}
                    className="text-2xl text-gray-500 cursor-pointer"
                >
                    ×
                </button>

            </div>

            <p className="text-sm text-gray-500 mb-4">
                {place.address}
            </p>

            {isOpen && (
                <iframe
                    src={mapEmbedUrl}
                    title={`Map of ${place.title}`}
                    className="w-full h-80 rounded-lg border border-gray-200"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                />
            )}

            <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center mt-4 bg-green-700 hover:bg-green-800 text-white py-3 rounded-lg text-sm font-medium"
            >
                Open in Google Maps
            </a>

        </dialog>
    )
}

export default PlaceCard