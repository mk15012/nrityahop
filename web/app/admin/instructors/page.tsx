"use client";

import { motion } from "framer-motion";
import { Plus, Mail, Phone, Calendar, BookOpen } from "lucide-react";
import AdminLayout from "../components/AdminLayout";

const instructors = [
  {
    id: 1,
    name: "Rupesh Sharma",
    email: "rupesh@nrityahop.com",
    phone: "+917977580785",
    specializations: ["Kathak", "Bollywood", "Semi-Classical"],
    experience: 10,
    classes: 4,
    students: 45,
    joinDate: "2019-01-15",
  },
  {
    id: 2,
    name: "Varsha Sharma",
    email: "varsha@nrityahop.com",
    phone: "+919876543210",
    specializations: ["Bharatanatyam", "Kids Dance", "Zumba"],
    experience: 8,
    classes: 5,
    students: 52,
    joinDate: "2019-01-15",
  },
];

export default function InstructorsPage() {
  return (
    <AdminLayout title="Instructors" currentPath="/admin/instructors">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">Instructors</h1>
            <p className="text-white/60">Manage dance instructors</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all">
            <Plus size={18} />
            Add Instructor
          </button>
        </div>

        {/* Instructors Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {instructors.map((instructor, index) => (
            <motion.div
              key={instructor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card p-6"
            >
              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-background text-2xl font-bold">
                  {instructor.name[0]}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-medium text-white mb-1">{instructor.name}</h3>
                  <div className="flex flex-wrap gap-2">
                    {instructor.specializations.map((spec, i) => (
                      <span key={i} className="px-2 py-0.5 bg-primary-400/10 text-primary-400 text-xs rounded-full">
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 bg-background-light rounded-xl">
                  <p className="text-white/40 text-xs mb-1">Experience</p>
                  <p className="text-white font-medium">{instructor.experience} Years</p>
                </div>
                <div className="p-3 bg-background-light rounded-xl">
                  <p className="text-white/40 text-xs mb-1">Classes</p>
                  <p className="text-white font-medium">{instructor.classes} Active</p>
                </div>
                <div className="p-3 bg-background-light rounded-xl">
                  <p className="text-white/40 text-xs mb-1">Students</p>
                  <p className="text-white font-medium">{instructor.students} Total</p>
                </div>
                <div className="p-3 bg-background-light rounded-xl">
                  <p className="text-white/40 text-xs mb-1">Joined</p>
                  <p className="text-white font-medium">{new Date(instructor.joinDate).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t border-white/5">
                <div className="flex items-center gap-2 text-white/60 text-sm">
                  <Mail size={14} />
                  {instructor.email}
                </div>
                <div className="flex items-center gap-2 text-white/60 text-sm">
                  <Phone size={14} />
                  {instructor.phone}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

