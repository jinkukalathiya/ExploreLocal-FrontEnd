import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Compass, Heart, Calendar, LogOut, Sparkles } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-4 z-50 px-4">
      <nav className="max-w-6xl mx-auto bg-white/80 backdrop-blur-xl border border-stone-200/80 shadow-sm rounded-full px-6 py-3 flex justify-between items-center">
        <Link
          to="/"
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-zinc-900 font-display"
        >
          <span className="bg-[#1B4332] text-[#D8F3DC] p-1.5 rounded-full">
            <Compass className="w-4 h-4" />
          </span>
          Explore<span className="text-[#2D6A4F]">Local</span>
        </Link>

        <div className="flex items-center gap-5 text-sm font-medium text-zinc-600">
          <Link to="/experiences" className="hover:text-zinc-950 transition">
            Explore
          </Link>

          {user ? (
            <>
              <Link
                to="/my-bookings"
                className="hidden sm:flex items-center gap-1.5 hover:text-zinc-950 transition"
              >
                <Calendar className="w-4 h-4" /> Bookings
              </Link>
              <Link
                to="/wishlist"
                className="hidden sm:flex items-center gap-1.5 hover:text-zinc-950 transition"
              >
                <Heart className="w-4 h-4" /> Saved
              </Link>

              {user.role === "customer" && (
                <Link
                  to="/become-provider"
                  className="flex items-center gap-1 bg-[#D8F3DC] text-[#1B4332] px-3.5 py-1.5 rounded-full text-xs font-semibold hover:bg-[#B7E4C7] transition"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Host
                </Link>
              )}
              {user.role === "provider" && (
                <Link
                  to="/provider"
                  className="text-[#2D6A4F] font-semibold hover:underline"
                >
                  Host Studio
                </Link>
              )}
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="text-[#2D6A4F] font-semibold hover:underline"
                >
                  Admin
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 bg-stone-100 hover:bg-stone-200 text-zinc-800 px-3.5 py-1.5 rounded-full text-xs font-semibold transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">
                  {user.name.split(" ")[0]}
                </span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3 py-1.5 hover:text-zinc-950 transition"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="bg-[#1B4332] hover:bg-[#2D6A4F] text-white px-4 py-2 rounded-full text-xs font-semibold transition shadow-sm"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
