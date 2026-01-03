"use client";

import { motion } from "framer-motion";
import { Plus, MapPin, Calendar, Clock, Users } from "lucide-react";
import AdminLayout from "../components/AdminLayout";

const studios = [
  {
    id: 1,
    name: "Studio A - Main Hall",
    capacity: 30,
    size: "800 sq ft",
    amenities: ["Air Conditioned", "Mirrors", "Sound System", "Wooden Floor"],
    status: "available",
    todayBookings: 4,
  },
  {
    id: 2,
    name: "Studio B - Practice Room",
    capacity: 15,
    size: "400 sq ft",
    amenities: ["Air Conditioned", "Mirrors", "Sound System"],
    status: "occupied",
    todayBookings: 6,
  },
];

const upcomingRentals = [
  { date: "Jan 15, 2024", time: "2:00 PM - 4:00 PM", studio: "Studio A", purpose: "Wedding Photoshoot", client: "Sharma Family" },
  { date: "Jan 18, 2024", time: "10:00 AM - 1:00 PM", studio: "Studio A", purpose: "Dance Workshop", client: "Dance Academy" },
  { date: "Jan 20, 2024", time: "6:00 PM - 9:00 PM", studio: "Studio B", purpose: "Private Practice", client: "Priya Patel" },
];

export default function StudiosPage() {
  return (
    <AdminLayout title="Studios" currentPath="/admin/studios">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">Studios</h1>
            <p className="text-white/60">Manage studio spaces and rentals</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all">
            <Plus size={18} />
            New Booking
          </button>
        </div>

        {/* Studios Grid */}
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
                <div>
                  <h3 className="text-xl font-medium text-white mb-1">{studio.name}</h3>
                  <span className={`px-2 py-0.5 text-xs rounded-full ${
                    studio.status === "available"
                      ? "bg-green-500/10 text-green-400"
                      : "bg-amber-500/10 text-amber-400"
                  }`}>
                    {studio.status === "available" ? "Available" : "Occupied"}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-serif text-white">{studio.capacity}</p>
                  <p className="text-white/40 text-xs">max capacity</p>
                </div>
              </div>

              <div className="flex items-center gap-4 mb-4 text-sm text-white/60">
                <span>{studio.size}</span>
                <span>•</span>
                <span>{studio.todayBookings} bookings today</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {studio.amenities.map((amenity, i) => (
                  <span key={i} className="px-2 py-1 bg-background-light text-white/70 text-xs rounded-lg">
                    {amenity}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Upcoming Rentals */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6"
        >
          <h2 className="text-lg font-serif text-white mb-4">Upcoming Rentals</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-white/40 text-sm text-left border-b border-white/5">
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Time</th>
                  <th className="pb-3 font-medium">Studio</th>
                  <th className="pb-3 font-medium">Purpose</th>
                  <th className="pb-3 font-medium">Client</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {upcomingRentals.map((rental, index) => (
                  <tr key={index} className="hover:bg-white/[0.02]">
                    <td className="py-3 text-white">{rental.date}</td>
                    <td className="py-3 text-white/70">{rental.time}</td>
                    <td className="py-3 text-white/70">{rental.studio}</td>
                    <td className="py-3 text-white/70">{rental.purpose}</td>
                    <td className="py-3 text-white/70">{rental.client}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}

