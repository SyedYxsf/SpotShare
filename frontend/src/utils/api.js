import axios from "axios"

export const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000"

const api = axios.create({
    baseURL: `${BASE_URL}/api`
})

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token")

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error.response?.status === 401 &&
            error.config?.headers?.Authorization &&
            !error.config?.url?.includes("/users/login")
        ) {
            localStorage.removeItem("token")
            localStorage.removeItem("user")

            window.dispatchEvent(new Event("auth-expired"))
        }

        return Promise.reject(error)
    }
)

export const getImageUrl = (image) => {
    if (!image) return ""

    if (image.startsWith("http://") || image.startsWith("https://")) {
        return image
    }

    return `${BASE_URL}${image}`
}

export default api