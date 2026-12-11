import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Toaster } from 'sonner';
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import ExploreExperiences from "./pages/ExploreExperiences";
import ExperienceDetails from "./pages/ExperienceDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyBookings from "./pages/MyBookings";
import Wishlist from "./pages/Wishlist";
import ProviderDashboard from "./pages/ProviderDashboard";
import AdminDashboard from "./pages/AdminDashboard";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Toaster position="bottom-right" richColors closeButton />
        <BrowserRouter>
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<ExploreExperiences />} />
            <Route path="/experiences" element={<ExploreExperiences />} />
            <Route path="/experiences/:id" element={<ExperienceDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Customer / Authenticated Routes */}
            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute
                  allowedRoles={["customer", "provider", "admin"]}
                >
                  <MyBookings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute
                  allowedRoles={["customer", "provider", "admin"]}
                >
                  <Wishlist />
                </ProtectedRoute>
              }
            />

            {/* Provider Route */}
            <Route
              path="/provider"
              element={
                <ProtectedRoute allowedRoles={["provider"]}>
                  <ProviderDashboard />
                </ProtectedRoute>
              }
            />

            {/* Admin Route */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
