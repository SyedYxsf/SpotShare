import {useState, useEffect} from "react"
import {Link, useNavigate, Navigate} from "react-router"
import {useAuth} from "../context/AuthContext"
import api from "../utils/api"

// Red asterisk shown next to required field labels
const RequiredStar = () => (
    <span className="text-red-600 ml-0.5" aria-hidden="true">*</span>
)

const Signup = () => {
    const navigate = useNavigate()
    const {isAuthenticated} = useAuth()

    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [profileImage, setProfileImage] = useState(null)
    const [preview, setPreview] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [photoError, setPhotoError] = useState("")

    useEffect(() => {
        if (!profileImage) {
            setPreview("")
            return
        }

        const imageUrl = URL.createObjectURL(profileImage)
        setPreview(imageUrl)

        return () => URL.revokeObjectURL(imageUrl)

    }, [profileImage])

    const handleImage = (e) => {
        const file = e.target.files[0]

        if (!file) return

        setError("")
        setPhotoError("")

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ]

        if (!allowedTypes.includes(file.type)) {
            setPhotoError("Only JPG, PNG and WEBP images are allowed")
            setProfileImage(null)
            e.target.value = ""
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            setPhotoError("Image size must be below 5 MB")
            setProfileImage(null)
            e.target.value = ""
            return
        }

        setProfileImage(file)
    }

    const handleSignup = async (e) => {
        e.preventDefault()

        setError("")
        setPhotoError("")

        if (!profileImage) {
            setPhotoError("Profile photo is required")
            return
        }

        if (!name.trim() || !email.trim() || !password) {
            setError("All fields are required")
            return
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters")
            return
        }

        const formData = new FormData()

        formData.append("name", name.trim())
        formData.append("email", email.trim().toLowerCase())
        formData.append("password", password)
        formData.append("profileImage", profileImage)

        try {
            setLoading(true)

            await api.post("/users/signup", formData)

            navigate("/login", {
                replace: true,
                state: {
                    message: "Account created successfully. Please login."
                }
            })

        } catch (error) {
            setError(
                error.response?.data?.msg ||
                error.response?.data?.message ||
                "Unable to create account"
            )

        } finally {
            setLoading(false)
        }
    }

    if (isAuthenticated) {
        return <Navigate to="/" replace />
    }

    const inputStyle = "w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-green-700"

    return (
        <div className="min-h-[85vh] flex items-center justify-center px-4 py-10">

            <div className="w-full max-w-md bg-white border border-gray-200 rounded-xl p-6 sm:p-8">

                <h1 className="text-2xl font-semibold text-gray-900">
                    Create an account
                </h1>

                <p className="text-sm text-gray-500 mt-2 mb-6">
                    Discover and share your favourite places.
                </p>

                <form onSubmit={handleSignup} className="space-y-5">

                    {/* Profile Image */}

                    <div className="flex flex-col items-center gap-3">

                        <div
                            className={`w-24 h-24 rounded-full bg-gray-100 border overflow-hidden flex items-center justify-center ${
                                photoError ? "border-red-500" : "border-gray-200"
                            }`}
                        >

                            {preview ? (
                                <img
                                    src={preview}
                                    alt="Profile preview"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <svg
                                    width="36"
                                    height="36"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    className="text-gray-400"
                                >
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
                                </svg>
                            )}

                        </div>

                        <label className="text-sm font-medium text-green-700 cursor-pointer">

                            {profileImage ? "Change photo" : "Upload profile photo"}
                            {!profileImage && <RequiredStar />}

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleImage}
                                className="hidden"
                                disabled={loading}
                                aria-required="true"
                            />

                        </label>

                        <p className="text-xs text-gray-400">
                            JPG, PNG or WEBP. Maximum 5 MB.
                        </p>

                        {photoError && (
                            <p role="alert" className="text-sm text-red-600">
                                {photoError}
                            </p>
                        )}

                    </div>

                    {/* Full Name */}

                    <div>
                        <label htmlFor="name" className="block text-sm font-medium mb-2">
                            Full name <RequiredStar />
                        </label>

                        <input
                            id="name"
                            type="text"
                            placeholder="Enter your name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className={inputStyle}
                            autoComplete="name"
                            required
                        />
                    </div>

                    {/* Email */}

                    <div>
                        <label htmlFor="email" className="block text-sm font-medium mb-2">
                            Email <RequiredStar />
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
                            Password <RequiredStar />
                        </label>

                        <div className="relative">

                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Create a password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={`${inputStyle} pr-16`}
                                autoComplete="new-password"
                                minLength={8}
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

                        <p className="text-xs text-gray-500 mt-2">
                            At least 8 characters
                        </p>
                    </div>

                    {/* Error Message */}

                    {error && (
                        <p role="alert" className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                            {error}
                        </p>
                    )}

                    {/* Submit Button */}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-green-700 hover:bg-green-800 text-white font-medium py-3 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? "Creating account..." : "Create account"}
                    </button>

                </form>

                <p className="text-sm text-center text-gray-500 mt-6">
                    Already have an account?{" "}
                    <Link to="/login" className="text-green-700 font-medium">
                        Login
                    </Link>
                </p>

            </div>
        </div>
    )
}

export default Signup