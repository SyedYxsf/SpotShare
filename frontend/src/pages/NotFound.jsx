import {Link} from "react-router"

const NotFound = () => {
    return (
        <main className="min-h-[80vh] flex flex-col items-center justify-center px-5 text-center">

            <h1 className="text-7xl font-bold text-green-700">
                404
            </h1>

            <h2 className="text-2xl font-semibold text-gray-900 mt-5">
                Page not found
            </h2>

            <p className="text-gray-500 mt-3">
                The page you are looking for does not exist.
            </p>

            <Link
                to="/"
                className="mt-6 bg-green-700 hover:bg-green-800 text-white px-6 py-3 rounded-lg"
            >
                Back to Home
            </Link>

        </main>
    )
}

export default NotFound