import {createContext, useContext, useState, useEffect} from "react"

const AuthContext = createContext()

const getSavedUser = () => {
    try {
        const token = localStorage.getItem("token")
        const user = localStorage.getItem("user")

        if (!token || !user) return null

        return JSON.parse(user)

    } catch (error) {
        return null
    }
}

export const AuthProvider = ({children}) => {
    const [user, setUser] = useState(getSavedUser)

    const login = (user, token) => {
        localStorage.setItem("token", token)
        localStorage.setItem("user", JSON.stringify(user))

        setUser(user)
    }

    // Update profile information
    const updateUser = (updatedUser) => {
        localStorage.setItem("user", JSON.stringify(updatedUser))

        setUser(updatedUser)
    }

    const logout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("user")

        setUser(null)
    }

    useEffect(() => {
        const handleExpiredSession = () => {
            logout()
        }

        window.addEventListener("auth-expired", handleExpiredSession)

        return () => {
            window.removeEventListener("auth-expired", handleExpiredSession)
        }
    }, [])

    return (
        <AuthContext.Provider value={{
            user,
            login,
            logout,
            updateUser,
            isAuthenticated: !!user
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)