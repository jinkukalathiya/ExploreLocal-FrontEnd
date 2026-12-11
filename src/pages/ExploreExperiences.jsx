import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  Clock,
  ArrowUpRight,
  SlidersHorizontal,
} from "lucide-react";
import { api } from "../api/axios";

export default function ExploreExperiences() {
  const [search, setSearch] = useState("");
  const [destination, setDestination] = useState("");
  const [category, setCategory] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const { data: destData } = useQuery({
    queryKey: ["destinations"],
    queryFn: async () => (await api.get("/destinations")).data,
  });

  const { data: catData } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await api.get("/categories")).data,
  });

  const { data: expData, isLoading } = useQuery({
    queryKey: ["experiences", { search, destination, category, maxPrice }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (destination) params.append("destination", destination);
      if (category) params.append("category", category);
      if (maxPrice) params.append("maxPrice", maxPrice);
      return (await api.get(`/experiences?${params.toString()}`)).data;
    },
  });

  const experiences = expData?.experiences || [];
  const categories = catData?.categories || [];

  return (
    <div className="min-h-screen pb-20">
      {/* Editorial Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-12 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto space-y-4"
        >
          <span className="inline-flex items-center gap-1.5 bg-[#D8F3DC] text-[#1B4332] text-xs font-semibold px-3.5 py-1.5 rounded-full">
            ✦ Curated by locals, loved by travelers
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-zinc-900 leading-[1.08]">
            Skip the tourist traps. <br />
            <span className="text-[#2D6A4F]">Live the city.</span>
          </h1>
          <p className="text-zinc-500 text-base md:text-lg max-w-xl mx-auto">
            Book authentic street food walks, hidden heritage trails, and
            hands-on workshops with verified local hosts.
          </p>
        </motion.div>

        {/* Floating Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-8 bg-white p-2 rounded-3xl border border-stone-200/90 shadow-lg shadow-stone-200/50 grid grid-cols-1 md:grid-cols-4 gap-2"
        >
          <div className="flex items-center gap-2 px-4 py-2.5 bg-stone-50 rounded-2xl">
            <Search className="w-4 h-4 text-zinc-400 shrink-0" />
            <input
              type="text"
              placeholder="Search experiences..."
              className="w-full bg-transparent text-sm text-zinc-800 placeholder:text-zinc-400 focus:outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 px-4 py-2.5 bg-stone-50 rounded-2xl">
            <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
            <select
              className="w-full bg-transparent text-sm text-zinc-800 focus:outline-none"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            >
              <option value="">Anywhere</option>
              {destData?.destinations?.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}, {d.state}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 px-4 py-2.5 bg-stone-50 rounded-2xl">
            <SlidersHorizontal className="w-4 h-4 text-zinc-400 shrink-0" />
            <input
              type="number"
              placeholder="Max budget (₹)"
              className="w-full bg-transparent text-sm text-zinc-800 placeholder:text-zinc-400 focus:outline-none"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          <button
            onClick={() => {
              setSearch("");
              setDestination("");
              setCategory("");
              setMaxPrice("");
            }}
            className="bg-[#1B4332] hover:bg-[#2D6A4F] text-white rounded-2xl py-2.5 px-4 text-sm font-semibold transition"
          >
            {search || destination || category || maxPrice
              ? "Reset Filters"
              : "Explore All"}
          </button>
        </motion.div>

        {/* Quick Category Pills */}
        {categories.length > 0 && (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              onClick={() => setCategory("")}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                category === ""
                  ? "bg-zinc-900 text-white"
                  : "bg-white border border-stone-200 text-zinc-600 hover:border-zinc-400"
              }`}
            >
              All Vibes
            </button>
            {categories.map((c) => (
              <button
                key={c._id}
                onClick={() => setCategory(c._id)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                  category === c._id
                    ? "bg-[#1B4332] text-white"
                    : "bg-white border border-stone-200 text-zinc-600 hover:border-zinc-400"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Experience Grid */}
      <section className="max-w-6xl mx-auto px-4 mt-4">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 bg-stone-200/70 animate-pulse rounded-3xl"
              />
            ))}
          </div>
        ) : experiences.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-stone-200">
            <p className="text-zinc-700 font-semibold">No experiences found</p>
            <p className="text-sm text-zinc-400 mt-1">
              Try adjusting your filters or checking another city.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {experiences.map((exp, idx) => (
              <motion.div
                key={exp._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -4 }}
              >
                <Link
                  to={`/experiences/${exp._id}`}
                  className="group block bg-white rounded-3xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-stone-200/60 transition-all duration-300"
                >
                  <div className="relative h-60 overflow-hidden bg-stone-100">
                    <img
                      src={
                        exp.images?.[0]?.url ||
                        "https://placehold.co/600x400?text=ExploreLocal"
                      }
                      alt={exp.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    {exp.categoryId?.name && (
                      <span className="absolute top-3.5 left-3.5 bg-white/90 backdrop-blur-md text-zinc-900 text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                        {exp.categoryId.name}
                      </span>
                    )}
                    <span className="absolute top-3.5 right-3.5 bg-zinc-900/75 backdrop-blur-md text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2D6A4F] uppercase tracking-wider">
                      <MapPin className="w-3.5 h-3.5" />
                      {exp.destinationId?.name}, {exp.destinationId?.state}
                    </div>

                    <h3 className="text-lg font-bold text-zinc-900 leading-snug group-hover:text-[#2D6A4F] transition line-clamp-1">
                      {exp.title}
                    </h3>

                    <p className="text-sm text-zinc-500 line-clamp-2 leading-relaxed">
                      {exp.description}
                    </p>

                    <div className="pt-3 border-t border-stone-100 flex justify-between items-center">
                      <span className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium">
                        <Clock className="w-3.5 h-3.5" /> {exp.duration}
                      </span>
                      <div className="text-right">
                        <span className="text-lg font-extrabold text-zinc-900">
                          ₹{exp.pricing?.adultPrice}
                        </span>
                        <span className="text-xs text-zinc-400"> / guest</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
