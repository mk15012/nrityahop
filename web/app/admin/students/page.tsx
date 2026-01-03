"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Users,
  Search,
  Plus,
  Filter,
  MoreVertical,
  Mail,
  Phone,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Edit,
  Trash2,
} from "lucide-react";
import AdminLayout from "../components/AdminLayout";

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  enrollmentDate: string;
  status: string;
  classes: string[];
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/students", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setStudents(data.students || []);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  // Sample data for display
  const sampleStudents = [
    { id: "1", firstName: "Priya", lastName: "Patel", email: "priya@example.com", phone: "+919876543211", enrollmentDate: "2024-01-15", status: "ACTIVE", classes: ["Kathak", "Bollywood"] },
    { id: "2", firstName: "Rahul", lastName: "Sharma", email: "rahul@example.com", phone: "+919876543212", enrollmentDate: "2024-01-10", status: "ACTIVE", classes: ["Hip-Hop"] },
    { id: "3", firstName: "Sneha", lastName: "Gupta", email: "sneha@example.com", phone: "+919876543213", enrollmentDate: "2024-01-05", status: "ACTIVE", classes: ["Zumba"] },
    { id: "4", firstName: "Amit", lastName: "Kumar", email: "amit@example.com", phone: "+919876543214", enrollmentDate: "2023-12-20", status: "INACTIVE", classes: ["Kathak"] },
    { id: "5", firstName: "Ananya", lastName: "Singh", email: "ananya@example.com", phone: "+919876543215", enrollmentDate: "2024-01-18", status: "ACTIVE", classes: ["Kids Dance"] },
  ];

  const displayStudents = students.length > 0 ? students : sampleStudents;

  const filteredStudents = displayStudents.filter(
    (s) =>
      s.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AdminLayout title="Students" currentPath="/admin/students">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">Students</h1>
            <p className="text-white/60">Manage all enrolled students</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all">
            <Plus size={18} />
            Add Student
          </button>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-background-card border border-white/10 rounded-xl text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-primary-400"
            />
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2.5 bg-background-card border border-white/10 rounded-xl text-white/70 hover:text-white hover:border-white/20 transition-all">
              <Filter size={16} />
              Filter
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-background-card border border-white/10 rounded-xl text-white/70 hover:text-white hover:border-white/20 transition-all">
              <Download size={16} />
              Export
            </button>
          </div>
        </div>

        {/* Students Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-background-light">
                <tr className="text-white/60 text-sm text-left">
                  <th className="px-6 py-4 font-medium">Student</th>
                  <th className="px-6 py-4 font-medium">Contact</th>
                  <th className="px-6 py-4 font-medium">Classes</th>
                  <th className="px-6 py-4 font-medium">Enrolled</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-white/40">
                      Loading students...
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-white/40">
                      No students found
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-white/[0.02]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400/50 to-primary-600/50 flex items-center justify-center text-white font-medium">
                            {student.firstName[0]}
                          </div>
                          <div>
                            <p className="text-white font-medium">{student.firstName} {student.lastName}</p>
                            <p className="text-white/40 text-sm">{student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-white/60 text-sm">
                          <Phone size={14} />
                          {student.phone}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {student.classes.map((cls, i) => (
                            <span key={i} className="px-2 py-0.5 bg-primary-400/10 text-primary-400 text-xs rounded-full">
                              {cls}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-white/60 text-sm">
                        {new Date(student.enrollmentDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          student.status === "ACTIVE"
                            ? "bg-green-500/10 text-green-400"
                            : "bg-red-500/10 text-red-400"
                        }`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <button className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white">
                            <Eye size={16} />
                          </button>
                          <button className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white">
                            <Edit size={16} />
                          </button>
                          <button className="p-2 hover:bg-red-500/10 rounded-lg text-white/40 hover:text-red-400">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-white/5 flex items-center justify-between">
            <p className="text-white/40 text-sm">
              Showing {filteredStudents.length} of {displayStudents.length} students
            </p>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white disabled:opacity-50" disabled>
                <ChevronLeft size={18} />
              </button>
              <span className="px-3 py-1 bg-primary-400/10 text-primary-400 rounded-lg text-sm">1</span>
              <button className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}

