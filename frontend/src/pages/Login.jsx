import {useState} from "react"
import {Link, useNavigate, useLocation, Navigate} from "react-router"
import {useAuth} from "../context/AuthContext"
import api from "../utils/api"

const Login = () => {
    const navigate = useNavigate()
    const location = useLocation()

    const {login, isAuthenticated} = useAuth()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const redirectTo = location.state?.from || "/"
    const successMessage = location.state?.message

    const handleLogin = async (e) => {
        e.preventDefault()

        setError("")

        if (!email.trim() || !password) {
            setError("Email and password are required")
            return
        }

        try {
            setLoading(true)

            const res = await api.post("/users/login", {
                email: email.trim().toLowerCase(),
                password
            })

            const {user, token} = res.data

            login(user, token)

            navigate(redirectTo, {replace: true})

        } catch (error) {
            setError(
                error.response?.data?.msg ||
                error.response?.data?.message ||
                "Unable to login. Please try again."
            )

        } finally {
            setLoading(false)
        }
    }

    if (isAuthenticated) {
        return <Navigate to={redirectTo} replace />
    }

    const inputStyle = "w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-green-700"

    return (
        <div className="min-h-[85vh] flex items-center justify-center px-4 py-10">

            <div className="w-full max-w-md bg-white border border-gray-200 rounded-xl p-6 sm:p-8">

                <h1 className="text-2xl font-semibold text-gray-900">
                    Welcome back
                </h1>

                <p className="text-sm text-gray-500 mt-2 mb-6">
                    Login to discover and share places.
                </p>

                {successMessage && (
                    <p role="status" className="text-sm text-green-700 bg-green-50 p-3 rounded-lg mb-5">
                        {successMessage}
                    </p>
                )}

                <form onSubmit={handleLogin} className="space-y-5">

                    {/* Email */}

                    <div>
                        <label htmlFor="email" className="block text-sm font-medium mb-2">
                            Email
                        </label>

                        <input
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className={inputStyle}
                            autoComplete="email"
                            required
                        />
                    </div>

                    {/* Password */}

                    <div>
                        <label htmlFor="password" className="block text-sm font-medium mb-2">
                            Password
                        </label>

                        <div className="relative">

                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={`${inputStyle} pr-16`}
                                autoComplete="current-password"
                                required
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 cursor-pointer"
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>

                        </div>
                    </div>

                    {/* Error Message */}

                    {error && (
                        <p role="alert" className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                            {error}
                        </p>
                    )}

                    {/* Login Button */}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-green-700 hover:bg-green-800 text-white font-medium py-3 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <p className="text-sm text-center text-gray-500 mt-6">
                    Don't have an account?{" "}
                    <Link to="/signup" className="text-green-700 font-medium">
                        Sign up
                    </Link>
                </p>

            </div>
        </div>
    )
}

export default Login