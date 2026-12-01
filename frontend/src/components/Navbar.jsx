import {useState, useEffect} from "react"
import {Link, NavLink, useNavigate, useLocation} from "react-router"
import {useAuth} from "../context/AuthContext"
import {getImageUrl} from "../utils/api"

const Navbar = () => {
    const {user, isAuthenticated, logout} = useAuth()
    const [menuOpen, setMenuOpen] = useState(false)

    const navigate = useNavigate()
    const location = useLocation()

    useEffect(() => {
        setMenuOpen(false)
    }, [location.pathname])

    const handleLogout = () => {
        logout()
        setMenuOpen(false)
        navigate("/login", {replace: true})
    }

    const linkStyle = ({isActive}) =>
        `text-sm font-medium transition-colors ${
            isActive
                ? "text-green-700"
                : "text-gray-600 hover:text-green-700"
        }`

    const navigationLinks = (
        <>
            <NavLink to="/" end className={linkStyle}>
                Users
            </NavLink>

            {isAuthenticated ? (
                <>
                    <NavLink
                        to={`/${user._id}/places`}
                        className={linkStyle}
                    >
                        My Places
                    </NavLink>

                    <NavLink
                        to="/places/new"
                        className={linkStyle}
                    >
                        Add Place
                    </NavLink>

                    <button
                        onClick={handleLogout}
                        className="text-sm font-medium text-gray-600 hover:text-red-600 cursor-pointer"
                    >
                        Logout
                    </button>

                   <Link
    to="/profile/edit"
    className="flex items-center gap-2 hover:opacity-75"
    title="Edit profile"
>
    <img
        src={getImageUrl(user.profileImage)}
        alt={user.name}
        className="w-9 h-9 rounded-full object-cover"
    />

    <span className="text-sm font-medium">
        {user.name}
    </span>
</Link>
                </>
            ) : (
                <>
                    <NavLink to="/login" className={linkStyle}>
                        Login
                    </NavLink>

                    <Link
                        to="/signup"
                        className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-lg text-sm font-medium"
                    >
                        Sign Up
                    </Link>
                </>
            )}
        </>
    )

    return (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <nav className="max-w-6xl mx-auto px-5 py-4">

                <div className="flex items-center justify-between">

                    <Link
                        to="/"
                        className="text-2xl font-bold text-green-700"
                    >
                        SpotShare
                    </Link>

                    {/* Desktop navigation */}

                    <div className="hidden md:flex items-center gap-6">
                        {navigationLinks}
                    </div>

                    {/* Mobile menu button */}

                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="md:hidden text-gray-700 cursor-pointer p-2"
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? (
                            <svg
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path d="M6 6L18 18M18 6L6 18" />
                            </svg>
                        ) : (
                            <svg
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path d="M3 6H21M3 12H21M3 18H21" />
                            </svg>
                        )}
                    </button>

                </div>

                {/* Mobile navigation */}

                {menuOpen && (
                    <div className="md:hidden flex flex-col items-start gap-5 pt-5 mt-4 border-t border-gray-200">
                        {navigationLinks}
                    </div>
                )}

            </nav>
        </header>
    )
}

export default Navbar