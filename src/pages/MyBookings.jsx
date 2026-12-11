import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Calendar, Users, CreditCard, XCircle } from "lucide-react";
import { toast } from "sonner";
import { api } from "../api/axios";
import { handlePayNow } from "../utils/razorpayCheckout";
import { useAuth } from "../context/AuthContext";

export default function MyBookings() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["myBookings"],
    queryFn: async () => (await api.get("/bookings/my-bookings")).data,
  });

  const cancelMutation = useMutation({
    mutationFn: async (bookingId) =>
      (
        await api.patch(`/bookings/${bookingId}/cancel`, {
          reason: "Cancelled by user",
        })
      ).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myBookings"] });
      toast.success("Booking cancelled");
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Could not cancel booking"),
  });

  if (isLoading)
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-zinc-500">
        Loading your bookings...
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-zinc-900">My Bookings</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Manage your upcoming experiences and payments.
        </p>
      </div>

      {data?.bookings?.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-3xl p-12 text-center text-zinc-500">
          You have no bookings yet.
        </div>
      ) : (
        <div className="space-y-4">
          {data?.bookings?.map((b, idx) => (
            <motion.div
              key={b._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white border border-stone-200/80 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row justify-between gap-5"
            >
              <div className="space-y-2">
                <span className="text-xs text-zinc-400 font-mono">
                  #{b.bookingNumber}
                </span>
                <h2 className="text-xl font-bold text-zinc-900">
                  {b.priceSnapshot?.experienceTitle}
                </h2>

                <div className="flex flex-wrap gap-4 text-sm text-zinc-600">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-zinc-400" />
                    {b.slotId?.startAt
                      ? new Date(b.slotId.startAt).toLocaleString()
                      : "N/A"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-zinc-400" />
                    {b.totalParticipants} guests • ₹
                    {b.priceSnapshot?.totalAmount}
                  </span>
                </div>

                <div className="pt-2 flex gap-2">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#D8F3DC] text-[#1B4332] uppercase">
                    {b.bookingStatus}
                  </span>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-stone-100 text-zinc-700 uppercase">
                    {b.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {b.bookingStatus === "pending" &&
                  b.paymentStatus === "unpaid" && (
                    <button
                      onClick={() =>
                        handlePayNow(b._id, user, () => {
                          toast.success("Payment successful!");
                          queryClient.invalidateQueries({
                            queryKey: ["myBookings"],
                          });
                        })
                      }
                      className="inline-flex items-center gap-1.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-white px-5 py-2.5 rounded-2xl text-sm font-semibold transition"
                    >
                      <CreditCard className="w-4 h-4" /> Pay Now
                    </button>
                  )}

                {["pending", "confirmed"].includes(b.bookingStatus) && (
                  <button
                    onClick={() => cancelMutation.mutate(b._id)}
                    disabled={cancelMutation.isPending}
                    className="inline-flex items-center gap-1.5 border border-rose-200 text-rose-600 hover:bg-rose-50 px-4 py-2.5 rounded-2xl text-sm font-semibold transition"
                  >
                    <XCircle className="w-4 h-4" /> Cancel
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
