import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, MapPin, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "../api/axios";

export default function Wishlist() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => (await api.get("/wishlist")).data,
  });

  const removeMutation = useMutation({
    mutationFn: async (experienceId) =>
      (await api.post("/wishlist/toggle", { experienceId })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success("Removed from saved spots");
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-zinc-500">
        Loading saved spots...
      </div>
    );
  }

  const experiences = data?.experiences || [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-zinc-900">
          Saved Experiences
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Your curated list of local adventures.
        </p>
      </div>

      {experiences.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-3xl p-12 text-center space-y-3">
          <Heart className="w-8 h-8 text-zinc-300 mx-auto" />
          <p className="text-zinc-600 font-medium">Your wishlist is empty.</p>
          <Link
            to="/experiences"
            className="inline-block bg-[#1B4332] text-white px-5 py-2.5 rounded-full text-xs font-semibold hover:bg-[#2D6A4F] transition"
          >
            Explore Experiences
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {experiences.map((exp, idx) => (
            <motion.div
              key={exp._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white border border-stone-200/80 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition"
            >
              <Link to={`/experiences/${exp._id}`}>
                <img
                  src={
                    exp.images?.[0]?.url ||
                    "https://placehold.co/600x400?text=ExploreLocal"
                  }
                  alt={exp.title}
                  className="w-full h-48 object-cover"
                />
              </Link>
              <div className="p-5 space-y-3">
                <div className="flex items-center gap-1 text-xs font-semibold text-[#2D6A4F] uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5" />
                  {exp.destinationId?.name}
                </div>
                <Link
                  to={`/experiences/${exp._id}`}
                  className="block font-bold text-lg text-zinc-900 hover:text-[#2D6A4F] transition line-clamp-1"
                >
                  {exp.title}
                </Link>
                <div className="pt-3 border-t border-stone-100 flex justify-between items-center">
                  <span className="font-extrabold text-zinc-900">
                    ₹{exp.pricing?.adultPrice}
                  </span>
                  <button
                    onClick={() => removeMutation.mutate(exp._id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
