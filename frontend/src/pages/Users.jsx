import {useState, useEffect} from "react"
import UserCard from "../components/UserCard"
import api from "../utils/api"

const Users = () => {
    const [users, setUsers] = useState([])
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [retry, setRetry] = useState(0)

    useEffect(() => {
        const controller = new AbortController()

        const getUsers = async () => {
            try {
                setLoading(true)
                setError("")

                const res = await api.get("/users", {
                    signal: controller.signal
                })

                setUsers(res.data)

            } catch (error) {
                if (error.code === "ERR_CANCELED") return

                setError(
                    error.response?.data?.msg ||
                    error.response?.data?.message ||
                    "Unable to load users"
                )

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        getUsers()

        return () => controller.abort()

    }, [retry])

    const filteredUsers = users.filter((user) =>
        user.name.toLowerCase().includes(search.trim().toLowerCase())
    )

    return (
        <main className="max-w-6xl mx-auto px-5 py-10">

            {/* Page Header */}

            <div className="mb-8">

                <h1 className="text-3xl font-semibold text-gray-900">
                    Explore Users
                </h1>

                <p className="text-gray-500 mt-2">
                    Discover places shared by our community.
                </p>

            </div>

            {/* Search */}

            <div className="mb-8">

                <input
                    type="search"
                    placeholder="Search users..."
                    aria-label="Search users"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full sm:max-w-sm bg-white border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-green-700"
                />

            </div>

            {/* Loading State */}

            {loading && (
                <div role="status" className="flex justify-center py-20">

                    <div className="w-8 h-8 border-4 border-gray-200 border-t-green-700 rounded-full animate-spin">
                    </div>

                    <span className="sr-only">Loading users</span>

                </div>
            )}

            {/* Error State */}

            {!loading && error && (
                <div className="text-center py-16">

                    <p className="text-red-600" role="alert">
                        {error}
                    </p>

                    <button
                        onClick={() => setRetry(retry + 1)}
                        className="mt-4 bg-green-700 text-white px-5 py-2 rounded-lg cursor-pointer"
                    >
                        Try again
                    </button>

                </div>
            )}

            {/* Users */}

            {!loading && !error && (
                <>
                    <p className="text-sm text-gray-500 mb-4">
                        {filteredUsers.length} {filteredUsers.length === 1 ? "user" : "users"}
                    </p>

                    {filteredUsers.length === 0 ? (

                        <div className="text-center border border-dashed border-gray-300 rounded-xl py-16">

                            <h2 className="font-medium text-gray-700">
                                No users found
                            </h2>

                            <p className="text-sm text-gray-500 mt-2">
                                {search.trim()
                                    ? "Try searching with a different name."
                                    : "Our community is just getting started."
                                }
                            </p>

                        </div>

                    ) : (

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                            {filteredUsers.map((user) => (
                                <UserCard
                                    key={user._id}
                                    user={user}
                                />
                            ))}

                        </div>

                    )}
                </>
            )}

        </main>
    )
}

export default Users