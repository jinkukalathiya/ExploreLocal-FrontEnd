import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  MapPin,
  Clock,
  Heart,
  Star,
  CheckCircle2,
  Calendar,
  Users,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { handlePayNow } from "../utils/razorpayCheckout";

export default function ExperienceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [selectedSlot, setSelectedSlot] = useState("");
  const [participants, setParticipants] = useState(1);
  const [isBooking, setIsBooking] = useState(false);

  const { data: expData, isLoading } = useQuery({
    queryKey: ["experience", id],
    queryFn: async () => (await api.get(`/experiences/${id}`)).data,
  });

  const { data: slotData } = useQuery({
    queryKey: ["availability", id],
    queryFn: async () =>
      (await api.get(`/experiences/${id}/availability`)).data,
  });

  const { data: reviewsData } = useQuery({
    queryKey: ["reviews", id],
    queryFn: async () => (await api.get(`/reviews/experience/${id}`)).data,
  });

  const wishlistMutation = useMutation({
    mutationFn: async () =>
      (await api.post("/wishlist/toggle", { experienceId: id })).data,
    onSuccess: (res) => toast.success(res.message),
    onError: () => toast.error("Please log in to save experiences"),
  });

  const handleReserveAndPay = async () => {
    if (!user) {
      toast.info("Please log in to book this experience");
      navigate("/login");
      return;
    }

    try {
      setIsBooking(true);
      const { data } = await api.post("/bookings", {
        experienceId: exp._id,
        slotId: selectedSlot,
        adults: participants,
        children: 0,
      });

      await handlePayNow(data.booking._id, user, () => {
        toast.success("Booking confirmed!");
        navigate("/my-bookings");
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Booking failed");
    } finally {
      setIsBooking(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="h-96 bg-stone-200/70 animate-pulse rounded-3xl" />
      </div>
    );
  }

  const exp = expData?.experience;
  if (!exp)
    return (
      <div className="p-12 text-center text-zinc-500">
        Experience not found.
      </div>
    );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto px-4 py-8 pb-20"
    >
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 mb-6 transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back to explore
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: Media, Details & Reviews */}
        <div className="lg:col-span-2 space-y-8">
          <div className="relative rounded-3xl overflow-hidden bg-stone-100 h-80 md:h-105 shadow-sm">
            <img
              src={
                exp.images?.[0]?.url ||
                "https://placehold.co/800x400?text=ExploreLocal"
              }
              alt={exp.title}
              className="w-full h-full object-cover"
            />
            {exp.categoryId?.name && (
              <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-md text-zinc-900 text-xs font-semibold px-3.5 py-1.5 rounded-full">
                {exp.categoryId.name}
              </span>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D6A4F] uppercase tracking-wider">
                <MapPin className="w-4 h-4" />
                {exp.destinationId?.name}, {exp.destinationId?.state}
              </span>

              {user && (
                <button
                  onClick={() => wishlistMutation.mutate()}
                  disabled={wishlistMutation.isPending}
                  className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-rose-300 hover:text-rose-600 px-4 py-2 rounded-full text-xs font-semibold transition shadow-sm"
                >
                  <Heart className="w-4 h-4" /> Save
                </button>
              )}
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold text-zinc-900 tracking-tight">
              {exp.title}
            </h1>

            <div className="flex items-center gap-4 text-sm text-zinc-500">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> {exp.duration}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-zinc-800 font-medium">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {reviewsData?.reviews?.length || 0} reviews
              </span>
            </div>

            <p className="text-zinc-600 leading-relaxed pt-2">
              {exp.description}
            </p>
          </div>

          {exp.inclusions?.length > 0 && (
            <div className="bg-white p-6 rounded-3xl border border-stone-200/80 space-y-3">
              <h3 className="text-lg font-bold text-zinc-900">
                What’s included
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {exp.inclusions.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 text-sm text-zinc-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Reviews */}
          <div className="pt-6 border-t border-stone-200 space-y-4">
            <h3 className="text-xl font-bold text-zinc-900">
              Guest Reviews ({reviewsData?.reviews?.length || 0})
            </h3>
            {reviewsData?.reviews?.length === 0 ? (
              <p className="text-zinc-500 text-sm bg-white p-6 rounded-2xl border border-stone-200">
                No reviews yet. Be the first to experience this!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {reviewsData?.reviews?.map((rev) => (
                  <div
                    key={rev._id}
                    className="bg-white border border-stone-200/80 rounded-2xl p-5 space-y-2"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-sm text-zinc-900">
                        {rev.customerId?.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                        ★ {rev.rating}/5
                      </span>
                    </div>
                    <p className="text-zinc-600 text-sm leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Sticky Booking Card */}
        <div className="lg:sticky lg:top-24 h-fit bg-white border border-stone-200/90 rounded-3xl p-6 shadow-lg shadow-stone-200/50 space-y-5">
          <div className="flex items-baseline justify-between border-b border-stone-100 pb-4">
            <div>
              <span className="text-3xl font-extrabold text-zinc-900">
                ₹{exp.pricing?.adultPrice}
              </span>
              <span className="text-sm text-zinc-500"> / guest</span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-2">
                <Calendar className="w-3.5 h-3.5" /> Select Date & Time
              </label>
              <select
                className="w-full bg-stone-50 border border-stone-200 rounded-2xl px-4 py-3 text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                value={selectedSlot}
                onChange={(e) => setSelectedSlot(e.target.value)}
              >
                <option value="">Choose an available slot</option>
                {slotData?.slots?.map((slot) => (
                  <option key={slot._id} value={slot._id}>
                    {new Date(slot.startAt).toLocaleString([], {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}{" "}
                    ({slot.remainingSeats} left)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-2">
                <Users className="w-3.5 h-3.5" /> Guests
              </label>
              <input
                type="number"
                min="1"
                className="w-full bg-stone-50 border border-stone-200 rounded-2xl px-4 py-3 text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                value={participants}
                onChange={(e) =>
                  setParticipants(Math.max(1, Number(e.target.value)))
                }
              />
            </div>
          </div>

          <div className="pt-2 border-t border-stone-100 flex justify-between text-sm font-semibold text-zinc-800">
            <span>Total</span>
            <span>₹{(exp.pricing?.adultPrice || 0) * participants}</span>
          </div>

          <button
            disabled={!selectedSlot || isBooking}
            onClick={handleReserveAndPay}
            className="w-full bg-[#1B4332] hover:bg-[#2D6A4F] text-white py-3.5 rounded-2xl font-semibold text-sm transition shadow-sm disabled:opacity-50"
          >
            {isBooking ? "Processing..." : "Reserve & Pay"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
