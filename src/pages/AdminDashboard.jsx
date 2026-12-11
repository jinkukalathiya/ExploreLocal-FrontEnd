import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, X, MapPin, Tag, Users, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { api } from "../api/axios";

export default function AdminDashboard() {
  const queryClient = useQueryClient();
  const [destForm, setDestForm] = useState({
    name: "",
    state: "",
    description: "",
  });
  const [catName, setCatName] = useState("");

  const { data: usersData } = useQuery({
    queryKey: ["adminUsers"],
    queryFn: async () => (await api.get("/admin/users")).data,
  });

  const { data: pendingProviders } = useQuery({
    queryKey: ["pendingProviders"],
    queryFn: async () => (await api.get("/admin/providers")).data,
  });

  const { data: pendingExperiences } = useQuery({
    queryKey: ["pendingExperiences"],
    queryFn: async () => (await api.get("/admin/experiences")).data,
  });

  const addDestMutation = useMutation({
    mutationFn: async (payload) =>
      (await api.post("/destinations", payload)).data,
    onSuccess: () => {
      toast.success("Destination added!");
      setDestForm({ name: "", state: "", description: "" });
      queryClient.invalidateQueries({ queryKey: ["destinations"] });
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Failed to add destination"),
  });

  const addCatMutation = useMutation({
    mutationFn: async (name) =>
      (
        await api.post("/categories", {
          name,
          slug: name.toLowerCase().replace(/\s+/g, "-"),
        })
      ).data,
    onSuccess: () => {
      toast.success("Category added!");
      setCatName("");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Failed to add category"),
  });

  const toggleUserMutation = useMutation({
    mutationFn: async (userId) =>
      (await api.patch(`/admin/users/${userId}/toggle-status`)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
      toast.success("User status updated");
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Action failed"),
  });

  const verifyProviderMutation = useMutation({
    mutationFn: async ({ id, status }) =>
      (await api.patch(`/admin/providers/${id}/verify`, { status })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pendingProviders"] });
      toast.success("Provider updated");
    },
  });

  const approveExpMutation = useMutation({
    mutationFn: async ({ id, status }) =>
      (await api.patch(`/admin/experiences/${id}/approve`, { status })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pendingExperiences"] });
      toast.success("Experience updated");
    },
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-zinc-900">Admin Console</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Manage destinations, approvals, and platform users.
        </p>
      </div>

      {/* Quick Seed Forms: Destinations & Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addDestMutation.mutate(destForm);
          }}
          className="bg-white border border-stone-200/80 rounded-3xl p-6 shadow-sm space-y-4"
        >
          <h2 className="font-bold text-lg text-zinc-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#2D6A4F]" /> Add Destination
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="City (e.g., Surat)"
              required
              className="bg-stone-50 border border-stone-200 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              value={destForm.name}
              onChange={(e) =>
                setDestForm({ ...destForm, name: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="State (e.g., Gujarat)"
              required
              className="bg-stone-50 border border-stone-200 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              value={destForm.state}
              onChange={(e) =>
                setDestForm({ ...destForm, state: e.target.value })
              }
            />
          </div>
          <input
            type="text"
            placeholder="Short description"
            required
            className="w-full bg-stone-50 border border-stone-200 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
            value={destForm.description}
            onChange={(e) =>
              setDestForm({ ...destForm, description: e.target.value })
            }
          />
          <button
            type="submit"
            disabled={addDestMutation.isPending}
            className="bg-[#1B4332] hover:bg-[#2D6A4F] text-white px-5 py-2.5 rounded-2xl text-xs font-semibold transition"
          >
            {addDestMutation.isPending ? "Adding..." : "Add Destination"}
          </button>
        </form>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            addCatMutation.mutate(catName);
          }}
          className="bg-white border border-stone-200/80 rounded-3xl p-6 shadow-sm space-y-4 flex flex-col justify-between"
        >
          <div className="space-y-4">
            <h2 className="font-bold text-lg text-zinc-900 flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#2D6A4F]" /> Add Category
            </h2>
            <input
              type="text"
              placeholder="Category Name (e.g., Food Walks)"
              required
              className="w-full bg-stone-50 border border-stone-200 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={addCatMutation.isPending}
            className="w-fit bg-[#1B4332] hover:bg-[#2D6A4F] text-white px-5 py-2.5 rounded-2xl text-xs font-semibold transition"
          >
            {addCatMutation.isPending ? "Adding..." : "Add Category"}
          </button>
        </form>
      </div>

      {/* Pending Approvals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-stone-200/80 rounded-3xl p-6 space-y-4 shadow-sm">
          <h2 className="font-bold text-lg text-zinc-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2D6A4F]" />
            Pending Providers ({pendingProviders?.providers?.length || 0})
          </h2>
          {pendingProviders?.providers?.length === 0 ? (
            <p className="text-sm text-zinc-400">No pending providers.</p>
          ) : (
            pendingProviders?.providers?.map((p) => (
              <div
                key={p._id}
                className="flex justify-between items-center border-b border-stone-100 pb-3 last:border-0"
              >
                <div>
                  <p className="font-semibold text-sm text-zinc-900">
                    {p.businessName}
                  </p>
                  <p className="text-xs text-zinc-500">{p.userId?.email}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      verifyProviderMutation.mutate({
                        id: p._id,
                        status: "approved",
                      })
                    }
                    className="bg-[#D8F3DC] text-[#1B4332] hover:bg-[#B7E4C7] p-2 rounded-full transition"
                    title="Approve"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      verifyProviderMutation.mutate({
                        id: p._id,
                        status: "rejected",
                      })
                    }
                    className="bg-rose-100 text-rose-600 hover:bg-rose-200 p-2 rounded-full transition"
                    title="Reject"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bg-white border border-stone-200/80 rounded-3xl p-6 space-y-4 shadow-sm">
          <h2 className="font-bold text-lg text-zinc-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2D6A4F]" />
            Pending Experiences ({pendingExperiences?.experiences?.length || 0})
          </h2>
          {pendingExperiences?.experiences?.length === 0 ? (
            <p className="text-sm text-zinc-400">No pending experiences.</p>
          ) : (
            pendingExperiences?.experiences?.map((exp) => (
              <div
                key={exp._id}
                className="flex justify-between items-center border-b border-stone-100 pb-3 last:border-0"
              >
                <div>
                  <p className="font-semibold text-sm text-zinc-900">
                    {exp.title}
                  </p>
                  <p className="text-xs text-zinc-500">
                    By {exp.providerId?.businessName}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      approveExpMutation.mutate({
                        id: exp._id,
                        status: "approved",
                      })
                    }
                    className="bg-[#D8F3DC] text-[#1B4332] hover:bg-[#B7E4C7] p-2 rounded-full transition"
                    title="Approve"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      approveExpMutation.mutate({
                        id: exp._id,
                        status: "rejected",
                      })
                    }
                    className="bg-rose-100 text-rose-600 hover:bg-rose-200 p-2 rounded-full transition"
                    title="Reject"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-stone-200/80 rounded-3xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-stone-100 flex items-center gap-2">
          <Users className="w-4 h-4 text-[#2D6A4F]" />
          <h2 className="text-lg font-bold text-zinc-900">
            Platform Users ({usersData?.total || 0})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 border-b border-stone-100 text-zinc-500 text-xs uppercase">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {usersData?.users?.map((u) => (
                <tr
                  key={u._id}
                  className="border-b border-stone-100 last:border-0"
                >
                  <td className="p-4 font-semibold text-zinc-900">{u.name}</td>
                  <td className="p-4 text-zinc-500">{u.email}</td>
                  <td className="p-4 uppercase text-xs font-bold text-zinc-600">
                    {u.role}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        u.isActive
                          ? "bg-[#D8F3DC] text-[#1B4332]"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {u.isActive ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => toggleUserMutation.mutate(u._id)}
                      className="text-[#2D6A4F] hover:underline font-semibold text-xs"
                    >
                      {u.isActive ? "Suspend" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
