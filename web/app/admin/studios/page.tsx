"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  MapPin,
  Calendar,
  Clock,
  Users,
  Edit,
  Trash2,
  X,
  Loader2,
  Check,
  CheckCircle,
  XCircle,
  User,
  Phone,
  Mail,
} from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { showSuccess, showError, showConfirm } from "@/lib/alerts";

interface Studio {
  id: number;
  name: string;
  description: string;
  capacity: number;
  size: string;
  sizeSqFt: number;
  amenities: string[];
  hourlyRate: number;
  status: string;
  isAvailable: boolean;
}

interface Rental {
  id: number;
  date: string;
  time: string;
  duration: number;
  purpose: string;
  client: string;
  email: string;
  phone: string;
  status: string;
  notes: string;
}

const COMMON_AMENITIES = [
  "Full-length Mirrors",
  "Sound System",
  "Air Conditioning",
  "Wooden Floor",
  "Changing Room",
  "Parking",
  "Wi-Fi",
  "Water Dispenser",
];

const TIME_SLOTS = [
  { label: "Morning (7 AM - 11 AM)", value: "07:00" },
  { label: "Afternoon (11 AM - 3 PM)", value: "11:00" },
  { label: "Evening (3 PM - 7 PM)", value: "15:00" },
  { label: "Night (7 PM - 10 PM)", value: "19:00" },
];

export default function StudiosPage() {
  const [loading, setLoading] = useState(true);
  const [studios, setStudios] = useState<Studio[]>([]);
  const [upcomingRentals, setUpcomingRentals] = useState<Rental[]>([]);
  const [showStudioModal, setShowStudioModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [editingStudio, setEditingStudio] = useState<Studio | null>(null);
  const [saving, setSaving] = useState(false);

  const [studioFormData, setStudioFormData] = useState({
    name: "",
    description: "",
    capacity: 20,
    sizeSqFt: 500,
    amenities: [] as string[],
    hourlyRate: 500,
  });

  const [bookingFormData, setBookingFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    eventDate: "",
    startTime: "07:00",
    duration: 4,
    eventType: "",
    notes: "",
  });

  const fetchStudios = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const studiosResponse = await fetch("http://localhost:5000/api/studios", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (studiosResponse.ok) {
        const studiosData = await studiosResponse.json();
        setStudios(studiosData.studios || []);
      }

      // Fetch upcoming rentals/bookings
      const rentalsResponse = await fetch("http://localhost:5000/api/bookings?limit=20", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (rentalsResponse.ok) {
        const rentalsData = await rentalsResponse.json();
        const formattedRentals = (rentalsData.bookings || []).map((b: any) => ({
          id: b.id,
          date: new Date(b.eventDate).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          time: b.startTime,
          duration: b.duration,
          purpose: b.eventType || b.type?.replace(/_/g, " ") || "Rental",
          client: b.customerName,
          email: b.customerEmail,
          phone: b.customerPhone,
          status: b.status,
          notes: b.notes || "",
        }));
        setUpcomingRentals(formattedRentals);
      }
    } catch (error) {
      console.error("Error fetching studios data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudios();
  }, []);

  // Studio Modal Functions
  const openAddStudioModal = () => {
    setEditingStudio(null);
    setStudioFormData({
      name: "",
      description: "",
      capacity: 20,
      sizeSqFt: 500,
      amenities: [],
      hourlyRate: 500,
    });
    setShowStudioModal(true);
  };

  const openEditStudioModal = (studio: Studio) => {
    setEditingStudio(studio);
    setStudioFormData({
      name: studio.name,
      description: studio.description || "",
      capacity: studio.capacity,
      sizeSqFt: studio.sizeSqFt,
      amenities: studio.amenities,
      hourlyRate: studio.hourlyRate,
    });
    setShowStudioModal(true);
  };

  const toggleAmenity = (amenity: string) => {
    if (studioFormData.amenities.includes(amenity)) {
      setStudioFormData({
        ...studioFormData,
        amenities: studioFormData.amenities.filter((a) => a !== amenity),
      });
    } else {
      setStudioFormData({
        ...studioFormData,
        amenities: [...studioFormData.amenities, amenity],
      });
    }
  };

  const handleStudioSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!studioFormData.name) {
      showError("Missing Fields", "Please enter a studio name");
      return;
    }

    setSaving(true);
    const token = localStorage.getItem("token");

    try {
      if (editingStudio) {
        const response = await fetch(`http://localhost:5000/api/studios/${editingStudio.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(studioFormData),
        });

        if (response.ok) {
          showSuccess("Studio Updated!", "The studio information has been updated.");
          setShowStudioModal(false);
          fetchStudios();
        } else {
          const errorData = await response.json();
          showError("Error", errorData.error || "Failed to update studio");
        }
      } else {
        const response = await fetch("http://localhost:5000/api/studios", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(studioFormData),
        });

        if (response.ok) {
          showSuccess("Studio Created!", "The new studio has been added.");
          setShowStudioModal(false);
          fetchStudios();
        } else {
          const errorData = await response.json();
          showError("Error", errorData.error || "Failed to create studio");
        }
      }
    } catch (error) {
      showError("Error", "Failed to save studio. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStudio = async (studio: Studio) => {
    const confirmed = await showConfirm(
      "Delete Studio?",
      `Are you sure you want to delete "${studio.name}"?`,
      "Delete",
      "Cancel"
    );

    if (confirmed) {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(`http://localhost:5000/api/studios/${studio.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          showSuccess("Deleted!", "The studio has been removed.");
          fetchStudios();
        } else {
          const errorData = await response.json();
          showError("Error", errorData.error || "Failed to delete studio");
        }
      } catch (error) {
        showError("Error", "Failed to delete studio. Please try again.");
      }
    }
  };

  const toggleAvailability = async (studio: Studio) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`http://localhost:5000/api/studios/${studio.id}/availability`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isAvailable: !studio.isAvailable }),
      });

      if (response.ok) {
        showSuccess("Updated!", `Studio marked as ${!studio.isAvailable ? "available" : "occupied"}`);
        fetchStudios();
      }
    } catch (error) {
      showError("Error", "Failed to update availability");
    }
  };

  // Booking Modal Functions
  const openAddBookingModal = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setBookingFormData({
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      eventDate: tomorrow.toISOString().split("T")[0],
      startTime: "07:00",
      duration: 4,
      eventType: "",
      notes: "",
    });
    setShowBookingModal(true);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!bookingFormData.customerName || !bookingFormData.customerEmail || !bookingFormData.customerPhone) {
      showError("Missing Fields", "Please fill in all required fields");
      return;
    }

    setSaving(true);
    const token = localStorage.getItem("token");

    try {
      const response = await fetch("http://localhost:5000/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: "STUDIO_RENTAL",
          ...bookingFormData,
          eventDate: new Date(bookingFormData.eventDate).toISOString(),
        }),
      });

      if (response.ok) {
        showSuccess("Booking Created!", "The booking has been added.");
        setShowBookingModal(false);
        fetchStudios();
      } else {
        const errorData = await response.json();
        showError("Error", errorData.error || "Failed to create booking");
      }
    } catch (error) {
      showError("Error", "Failed to create booking. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const updateBookingStatus = async (booking: Rental, newStatus: string) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`http://localhost:5000/api/bookings/${booking.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        showSuccess("Updated!", `Booking marked as ${newStatus.toLowerCase()}`);
        fetchStudios();
      } else {
        showError("Error", "Failed to update booking status");
      }
    } catch (error) {
      showError("Error", "Failed to update booking");
    }
  };

  const deleteBooking = async (booking: Rental) => {
    const confirmed = await showConfirm(
      "Delete Booking?",
      `Are you sure you want to delete the booking for "${booking.client}"?`,
      "Delete",
      "Cancel"
    );

    if (confirmed) {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(`http://localhost:5000/api/bookings/${booking.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          showSuccess("Deleted!", "The booking has been removed.");
          fetchStudios();
        } else {
          showError("Error", "Failed to delete booking");
        }
      } catch (error) {
        showError("Error", "Failed to delete booking");
      }
    }
  };

  return (
    <AdminLayout title="Studios" currentPath="/admin/studios">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">Studios & Bookings</h1>
            <p className="text-white/60">Manage studio spaces and rental bookings</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={openAddBookingModal}
              className="flex items-center gap-2 px-4 py-2.5 bg-white/10 text-white font-medium rounded-xl hover:bg-white/20 transition-all"
            >
              <Calendar size={18} />
              Add Booking
            </button>
            <button
              onClick={openAddStudioModal}
              className="flex items-center gap-2 px-4 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all"
            >
              <Plus size={18} />
              Add Studio
            </button>
          </div>
        </div>

        {/* Studios Grid */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="h-6 bg-white/10 rounded w-1/2 mb-4" />
                <div className="h-4 bg-white/10 rounded w-1/3 mb-4" />
                <div className="flex gap-2">
                  <div className="h-6 bg-white/10 rounded w-20" />
                  <div className="h-6 bg-white/10 rounded w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : studios.length === 0 ? (
          <div className="card p-12 text-center">
            <MapPin className="w-12 h-12 text-white/20 mx-auto mb-4" />
            <h3 className="text-white/60 mb-2">No Studios Found</h3>
            <p className="text-white/40 text-sm mb-4">Add studios to manage your spaces</p>
            <button onClick={openAddStudioModal} className="text-primary-400 hover:underline">
              Add your first studio
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {studios.map((studio, index) => (
              <motion.div
                key={studio.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-medium text-white mb-1">{studio.name}</h3>
                    <button
                      onClick={() => toggleAvailability(studio)}
                      className={`px-2 py-0.5 text-xs rounded-full cursor-pointer transition-all ${
                        studio.status === "available"
                          ? "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                          : "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                      }`}
                    >
                      {studio.status === "available" ? "Available" : "Occupied"}
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditStudioModal(studio)}
                      className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteStudio(studio)}
                      className="p-2 hover:bg-red-500/10 rounded-lg text-white/40 hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-4 mb-4 text-sm text-white/60">
                  <div className="flex items-center gap-1">
                    <Users size={14} />
                    <span>{studio.capacity} max</span>
                  </div>
                  <span>•</span>
                  <span>{studio.size}</span>
                  <span>•</span>
                  <span>₹{studio.hourlyRate}/hr</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {studio.amenities.slice(0, 4).map((amenity, i) => (
                    <span key={i} className="px-2 py-1 bg-background-light text-white/70 text-xs rounded-lg">
                      {amenity}
                    </span>
                  ))}
                  {studio.amenities.length > 4 && (
                    <span className="px-2 py-1 bg-white/10 text-white/60 text-xs rounded-lg">
                      +{studio.amenities.length - 4} more
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Bookings Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-serif text-white">All Bookings</h2>
            <button
              onClick={openAddBookingModal}
              className="text-primary-400 text-sm hover:underline flex items-center gap-1"
            >
              <Plus size={14} />
              Add Booking
            </button>
          </div>
          {loading ? (
            <div className="animate-pulse space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-white/10 rounded" />
              ))}
            </div>
          ) : upcomingRentals.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-10 h-10 text-white/20 mx-auto mb-2" />
              <p className="text-white/40 mb-2">No bookings yet</p>
              <button onClick={openAddBookingModal} className="text-primary-400 text-sm hover:underline">
                Add your first booking
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-white/40 text-sm text-left border-b border-white/5">
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Time</th>
                    <th className="pb-3 font-medium">Client</th>
                    <th className="pb-3 font-medium">Contact</th>
                    <th className="pb-3 font-medium">Purpose</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {upcomingRentals.map((rental) => (
                    <tr key={rental.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 text-white">{rental.date}</td>
                      <td className="py-3 text-white/70">{rental.time}</td>
                      <td className="py-3 text-white font-medium">{rental.client}</td>
                      <td className="py-3">
                        <div className="text-white/60 text-sm">
                          <div>{rental.phone}</div>
                          <div className="text-white/40 text-xs truncate max-w-[150px]">{rental.email}</div>
                        </div>
                      </td>
                      <td className="py-3 text-white/70 capitalize">{rental.purpose.toLowerCase()}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 text-xs rounded-full ${
                            rental.status === "CONFIRMED"
                              ? "bg-green-500/10 text-green-400"
                              : rental.status === "PENDING"
                              ? "bg-amber-500/10 text-amber-400"
                              : rental.status === "COMPLETED"
                              ? "bg-blue-500/10 text-blue-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {rental.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          {rental.status === "PENDING" && (
                            <button
                              onClick={() => updateBookingStatus(rental, "CONFIRMED")}
                              className="p-1.5 hover:bg-green-500/10 rounded-lg text-white/40 hover:text-green-400"
                              title="Confirm"
                            >
                              <CheckCircle size={16} />
                            </button>
                          )}
                          {rental.status === "CONFIRMED" && (
                            <button
                              onClick={() => updateBookingStatus(rental, "COMPLETED")}
                              className="p-1.5 hover:bg-blue-500/10 rounded-lg text-white/40 hover:text-blue-400"
                              title="Mark Complete"
                            >
                              <Check size={16} />
                            </button>
                          )}
                          {(rental.status === "PENDING" || rental.status === "CONFIRMED") && (
                            <button
                              onClick={() => updateBookingStatus(rental, "CANCELLED")}
                              className="p-1.5 hover:bg-amber-500/10 rounded-lg text-white/40 hover:text-amber-400"
                              title="Cancel"
                            >
                              <XCircle size={16} />
                            </button>
                          )}
                          <button
                            onClick={() => deleteBooking(rental)}
                            className="p-1.5 hover:bg-red-500/10 rounded-lg text-white/40 hover:text-red-400"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>

      {/* Studio Add/Edit Modal */}
      <AnimatePresence>
        {showStudioModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowStudioModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-background-card border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b border-white/10">
                <h2 className="text-xl font-serif text-white">
                  {editingStudio ? "Edit Studio" : "Add New Studio"}
                </h2>
                <button onClick={() => setShowStudioModal(false)} className="text-white/40 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleStudioSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-white/60 text-sm mb-2">Studio Name *</label>
                  <input
                    type="text"
                    value={studioFormData.name}
                    onChange={(e) => setStudioFormData({ ...studioFormData, name: e.target.value })}
                    placeholder="e.g., Main Studio"
                    className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                  />
                </div>

                <div>
                  <label className="block text-white/60 text-sm mb-2">Description</label>
                  <textarea
                    rows={2}
                    value={studioFormData.description}
                    onChange={(e) => setStudioFormData({ ...studioFormData, description: e.target.value })}
                    placeholder="Brief description..."
                    className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Capacity</label>
                    <input
                      type="number"
                      min="1"
                      value={studioFormData.capacity}
                      onChange={(e) => setStudioFormData({ ...studioFormData, capacity: parseInt(e.target.value) || 20 })}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                    />
                  </div>
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Size (sq ft)</label>
                    <input
                      type="number"
                      min="1"
                      value={studioFormData.sizeSqFt}
                      onChange={(e) => setStudioFormData({ ...studioFormData, sizeSqFt: parseInt(e.target.value) || 500 })}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                    />
                  </div>
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Rate (₹/hr)</label>
                    <input
                      type="number"
                      min="0"
                      value={studioFormData.hourlyRate}
                      onChange={(e) => setStudioFormData({ ...studioFormData, hourlyRate: parseInt(e.target.value) || 500 })}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-white/60 text-sm mb-2">Amenities</label>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_AMENITIES.map((amenity) => (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => toggleAmenity(amenity)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-all ${
                          studioFormData.amenities.includes(amenity)
                            ? "bg-primary-400/20 text-primary-400 border border-primary-400/30"
                            : "bg-background-light text-white/60 border border-transparent hover:text-white"
                        }`}
                      >
                        {studioFormData.amenities.includes(amenity) && <Check size={14} />}
                        {amenity}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowStudioModal(false)}
                    className="flex-1 px-4 py-2.5 border border-white/10 text-white rounded-xl hover:bg-white/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 px-4 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Saving...
                      </>
                    ) : editingStudio ? (
                      "Update Studio"
                    ) : (
                      "Create Studio"
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Booking Add Modal */}
      <AnimatePresence>
        {showBookingModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowBookingModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-background-card border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b border-white/10">
                <h2 className="text-xl font-serif text-white">Add New Booking</h2>
                <button onClick={() => setShowBookingModal(false)} className="text-white/40 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleBookingSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-white/60 text-sm mb-2">Client Name *</label>
                  <div className="relative">
                    <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                    <input
                      type="text"
                      value={bookingFormData.customerName}
                      onChange={(e) => setBookingFormData({ ...bookingFormData, customerName: e.target.value })}
                      placeholder="Full name"
                      className="w-full pl-10 pr-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Email *</label>
                    <div className="relative">
                      <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                      <input
                        type="email"
                        value={bookingFormData.customerEmail}
                        onChange={(e) => setBookingFormData({ ...bookingFormData, customerEmail: e.target.value })}
                        placeholder="email@example.com"
                        className="w-full pl-10 pr-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Phone *</label>
                    <div className="relative">
                      <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                      <input
                        type="tel"
                        value={bookingFormData.customerPhone}
                        onChange={(e) => setBookingFormData({ ...bookingFormData, customerPhone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full pl-10 pr-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Date *</label>
                    <input
                      type="date"
                      value={bookingFormData.eventDate}
                      onChange={(e) => setBookingFormData({ ...bookingFormData, eventDate: e.target.value })}
                      min={new Date().toISOString().split("T")[0]}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                    />
                  </div>
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Time Slot *</label>
                    <select
                      value={bookingFormData.startTime}
                      onChange={(e) => setBookingFormData({ ...bookingFormData, startTime: e.target.value })}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot.value} value={slot.value}>
                          {slot.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Duration (hours)</label>
                    <select
                      value={bookingFormData.duration}
                      onChange={(e) => setBookingFormData({ ...bookingFormData, duration: parseInt(e.target.value) })}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                    >
                      <option value={2}>2 hours</option>
                      <option value={4}>4 hours (Half Day)</option>
                      <option value={6}>6 hours</option>
                      <option value={8}>8 hours (Full Day)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Purpose</label>
                    <select
                      value={bookingFormData.eventType}
                      onChange={(e) => setBookingFormData({ ...bookingFormData, eventType: e.target.value })}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                    >
                      <option value="">Select purpose</option>
                      <option value="Workshop">Workshop</option>
                      <option value="Rehearsal">Rehearsal</option>
                      <option value="Photoshoot">Photoshoot</option>
                      <option value="Music Video">Music Video</option>
                      <option value="Private Event">Private Event</option>
                      <option value="Yoga/Fitness">Yoga/Fitness</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-white/60 text-sm mb-2">Notes</label>
                  <textarea
                    rows={2}
                    value={bookingFormData.notes}
                    onChange={(e) => setBookingFormData({ ...bookingFormData, notes: e.target.value })}
                    placeholder="Any special requirements..."
                    className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowBookingModal(false)}
                    className="flex-1 px-4 py-2.5 border border-white/10 text-white rounded-xl hover:bg-white/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 px-4 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Create Booking"
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
