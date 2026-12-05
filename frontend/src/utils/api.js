import axios from "axios"

const BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "")

const api = axios.create({
    baseURL: `${BASE_URL}/api`,
    timeout: 120000
})

// Request interceptor
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token")

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// Response interceptor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error.response?.status === 401 &&
            !error.config?.url?.includes("/users/login")
        ) {
            localStorage.removeItem("token")
            localStorage.removeItem("user")

            window.dispatchEvent(new Event("auth-expired"))
        }

        return Promise.reject(error)
    }
)

// Get image URL
export const getImageUrl = (imagePath) => {
    if (!imagePath) return ""

    if (
        imagePath.startsWith("https://") ||
        imagePath.startsWith("http://")
    ) {
        return imagePath
    }

    return `${BASE_URL}${imagePath}`
}

export default api