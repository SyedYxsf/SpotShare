import {Routes, Route} from "react-router"

import Navbar from "./components/Navbar"
import ProtectedRoute from "./components/ProtectedRoute"

import Users from "./pages/Users"
import Login from "./pages/Login"
import Signup from "./pages/Signup"
import UserPlaces from "./pages/UserPlaces"
import AddPlace from "./pages/AddPlace"
import EditPlace from "./pages/EditPlace"
import NotFound from "./pages/NotFound"
import EditProfile from "./pages/EditProfile"

const App = () => {
    return (
        <div className="min-h-screen">

            <Navbar />

            <Routes>

                {/* Public Routes */}

                <Route
                    path="/"
                    element={<Users />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/signup"
                    element={<Signup />}
                />

                <Route
                    path="/:userId/places"
                    element={<UserPlaces />}
                />

                {/* Private Routes */}

                <Route
                    path="/places/new"
                    element={
                        <ProtectedRoute>
                            <AddPlace />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/places/:placeId/edit"
                    element={
                        <ProtectedRoute>
                            <EditPlace />
                        </ProtectedRoute>
                    }
                />

                <Route
    path="/profile/edit"
    element={
        <ProtectedRoute>
            <EditProfile />
        </ProtectedRoute>
    }
/>

                {/* Invalid Routes */}

                <Route
                    path="*"
                    element={<NotFound />}
                />

            </Routes>

        </div>
    )
}

export default App