"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Filter, Edit, Trash2, Users, Clock } from "lucide-react";
import AdminLayout from "../components/AdminLayout";

const classes = [
  { id: 1, name: "Kathak Beginners", style: "Kathak", instructor: "Varsha", schedule: "Mon, Wed, Fri 10:00 AM", students: 12, fee: 2500, status: "active" },
  { id: 2, name: "Bollywood Basics", style: "Bollywood", instructor: "Rupesh", schedule: "Tue, Thu 7:00 PM", students: 18, fee: 2000, status: "active" },
  { id: 3, name: "Bharatanatyam", style: "Bharatanatyam", instructor: "Varsha", schedule: "Tue, Thu, Sat 9:00 AM", students: 10, fee: 2500, status: "active" },
  { id: 4, name: "Zumba Fitness", style: "Zumba", instructor: "Varsha", schedule: "Mon-Fri 7:00 AM", students: 20, fee: 1500, status: "active" },
  { id: 5, name: "Kids Dance (4-7)", style: "Kids", instructor: "Varsha", schedule: "Sat 11:00 AM", students: 10, fee: 1500, status: "active" },
  { id: 6, name: "Hip-Hop Groove", style: "Hip-Hop", instructor: "Rupesh", schedule: "Wed, Sat 5:00 PM", students: 14, fee: 2000, status: "active" },
];

export default function ClassesPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredClasses = classes.filter(
    (c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           c.style.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AdminLayout title="Classes" currentPath="/admin/classes">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">Classes</h1>
            <p className="text-white/60">Manage dance classes and batches</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all">
            <Plus size={18} />
            Add Class
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search classes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-background-card border border-white/10 rounded-xl text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-primary-400"
          />
        </div>

        {/* Classes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClasses.map((cls, index) => (
            <motion.div
              key={cls.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card p-5 hover:border-primary-400/30 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-white font-medium mb-1">{cls.name}</h3>
                  <span className="px-2 py-0.5 bg-primary-400/10 text-primary-400 text-xs rounded-full">
                    {cls.style}
                  </span>
                </div>
                <div className="flex gap-1">
                  <button className="p-1.5 hover:bg-white/5 rounded-lg text-white/40 hover:text-white">
                    <Edit size={14} />
                  </button>
                  <button className="p-1.5 hover:bg-red-500/10 rounded-lg text-white/40 hover:text-red-400">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-white/60">
                  <Users size={14} />
                  <span>Instructor: {cls.instructor}</span>
                </div>
                <div className="flex items-center gap-2 text-white/60">
                  <Clock size={14} />
                  <span>{cls.schedule}</span>
                </div>
              </div>

              <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
                <div className="flex items-center gap-2">
                  <Users size={14} className="text-primary-400" />
                  <span className="text-white text-sm">{cls.students} students</span>
                </div>
                <span className="text-white font-medium">₹{cls.fee}/mo</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

