import {Link} from "react-router"
import {getImageUrl} from "../utils/api"

const UserCard = ({user}) => {
    return (
        <Link
            to={`/${user._id}/places`}
            className="flex items-center gap-4 bg-white border border-gray-200 rounded-xl p-5 hover:border-green-700 transition-colors"
        >

            <img
                src={getImageUrl(user.profileImage)}
                alt={user.name}
                className="w-16 h-16 rounded-full object-cover bg-gray-100"
                loading="lazy"
            />

            <div className="flex-1 min-w-0">

                <h2 className="text-lg font-semibold text-gray-900 truncate">
                    {user.name}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                    {user.placesCount} {user.placesCount === 1 ? "place" : "places"} shared
                </p>

            </div>

            <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-gray-400 shrink-0"
            >
                <path d="M9 18l6-6-6-6" />
            </svg>

        </Link>
    )
}

export default UserCard