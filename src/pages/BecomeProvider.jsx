import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axios";

export default function BecomeProvider() {
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/providers/register", { businessName, description });
      alert("Application submitted! An admin will review it shortly.");
      navigate("/provider");
    } catch (err) {
      alert(err.response?.data?.message || "Application failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Become a Local Host
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Share your city’s culture, food, and hidden gems with travelers.
          </p>
        </div>

        <input
          type="text"
          placeholder="Business or Brand Name (e.g., Surat Heritage Walks)"
          required
          className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
        />

        <textarea
          placeholder="Tell us about the experiences you plan to host..."
          required
          rows="4"
          className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold transition disabled:opacity-50"
        >
          {loading ? "Submitting..." : "Submit Host Application"}
        </button>
      </form>
    </div>
  );
}
