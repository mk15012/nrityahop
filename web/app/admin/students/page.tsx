"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Search,
  Plus,
  Filter,
  Phone,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit,
  Trash2,
  X,
  Loader2,
  Mail,
} from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { showSuccess, showError, showConfirm } from "@/lib/alerts";

interface Student {
  id: number;
  oduserId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: string;
  classes: string[];
  guardianName?: string;
  guardianPhone?: string;
  createdAt: string;
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    guardianName: "",
    guardianPhone: "",
  });

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/students", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        const formattedStudents = (data.students || []).map((s: any) => ({
          id: s.id,
          userId: s.userId,
          firstName: s.user?.firstName || "",
          lastName: s.user?.lastName || "",
          email: s.user?.email || "",
          phone: s.user?.phone || "",
          status: s.user?.status || "ACTIVE",
          classes: (s.enrollments || []).map((e: any) => e.batch?.class?.name || "").filter(Boolean),
          guardianName: s.guardianName || "",
          guardianPhone: s.guardianPhone || "",
          createdAt: s.createdAt,
        }));
        setStudents(formattedStudents);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(
    (s) =>
      s.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAddModal = () => {
    setEditingStudent(null);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      guardianName: "",
      guardianPhone: "",
    });
    setShowModal(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setFormData({
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      phone: student.phone,
      guardianName: student.guardianName || "",
      guardianPhone: student.guardianPhone || "",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.firstName || !formData.lastName || !formData.email) {
      showError("Missing Fields", "Please fill in all required fields");
      return;
    }

    setSaving(true);
    const token = localStorage.getItem("token");

    try {
      if (editingStudent) {
        // Update student
        const response = await fetch(`http://localhost:5000/api/students/${editingStudent.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            guardianName: formData.guardianName,
            guardianPhone: formData.guardianPhone,
          }),
        });

        if (response.ok) {
          showSuccess("Student Updated!", "The student information has been updated.");
          setShowModal(false);
          fetchStudents();
        } else {
          const errorData = await response.json();
          showError("Error", errorData.error || "Failed to update student");
        }
      } else {
        // Create student
        const response = await fetch("http://localhost:5000/api/students", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(formData),
        });

        if (response.ok) {
          showSuccess("Student Created!", "The new student has been added.");
          setShowModal(false);
          fetchStudents();
        } else {
          const errorData = await response.json();
          showError("Error", errorData.error || "Failed to create student");
        }
      }
    } catch (error) {
      showError("Error", "Failed to save student. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (student: Student) => {
    const confirmed = await showConfirm(
      "Delete Student?",
      `Are you sure you want to delete "${student.firstName} ${student.lastName}"? ${student.classes.length > 0 ? "This student has active enrollments and will be deactivated instead." : ""}`,
      "Delete",
      "Cancel"
    );

    if (confirmed) {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(`http://localhost:5000/api/students/${student.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          showSuccess("Deleted!", "The student has been removed.");
          fetchStudents();
        } else {
          const errorData = await response.json();
          showError("Error", errorData.error || "Failed to delete student");
        }
      } catch (error) {
        showError("Error", "Failed to delete student. Please try again.");
      }
    }
  };

  return (
    <AdminLayout title="Students" currentPath="/admin/students">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">Students</h1>
            <p className="text-white/60">Manage all enrolled students</p>
          </div>
          <button 
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all"
          >
            <Plus size={18} />
            Add Student
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search students..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-background-card border border-white/10 rounded-xl text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-primary-400"
          />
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
                  <th className="px-6 py-4 font-medium">Guardian</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="flex items-center justify-center gap-3">
                        <Loader2 className="w-5 h-5 text-primary-400 animate-spin" />
                        <span className="text-white/40">Loading students...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-white/40">
                      {students.length === 0 ? (
                        <div>
                          <p className="mb-2">No students registered yet</p>
                          <button onClick={openAddModal} className="text-primary-400 hover:underline">
                            Add your first student
                          </button>
                        </div>
                      ) : (
                        "No students match your search"
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-white/[0.02]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400/50 to-primary-600/50 flex items-center justify-center text-white font-medium">
                            {student.firstName?.[0] || "S"}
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
                          {student.phone || "N/A"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {student.classes.length > 0 ? (
                            student.classes.slice(0, 2).map((cls, i) => (
                              <span key={i} className="px-2 py-0.5 bg-primary-400/10 text-primary-400 text-xs rounded-full">
                                {cls}
                              </span>
                            ))
                          ) : (
                            <span className="text-white/40 text-sm">No classes</span>
                          )}
                          {student.classes.length > 2 && (
                            <span className="px-2 py-0.5 bg-white/10 text-white/60 text-xs rounded-full">
                              +{student.classes.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-white/60 text-sm">
                        {student.guardianName || "N/A"}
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
                          <button 
                            onClick={() => openEditModal(student)}
                            className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white"
                          >
                            <Edit size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(student)}
                            className="p-2 hover:bg-red-500/10 rounded-lg text-white/40 hover:text-red-400"
                          >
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

          <div className="px-6 py-4 border-t border-white/5 flex items-center justify-between">
            <p className="text-white/40 text-sm">
              Showing {filteredStudents.length} of {students.length} students
            </p>
          </div>
        </motion.div>
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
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
                  {editingStudent ? "Edit Student" : "Add New Student"}
                </h2>
                <button onClick={() => setShowModal(false)} className="text-white/40 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/60 text-sm mb-2">First Name *</label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      disabled={!!editingStudent}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Last Name *</label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      disabled={!!editingStudent}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 disabled:opacity-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-white/60 text-sm mb-2">Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    disabled={!!editingStudent}
                    className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-white/60 text-sm mb-2">Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    disabled={!!editingStudent}
                    className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 disabled:opacity-50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Guardian Name</label>
                    <input
                      type="text"
                      value={formData.guardianName}
                      onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                    />
                  </div>
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Guardian Phone</label>
                    <input
                      type="tel"
                      value={formData.guardianPhone}
                      onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                    />
                  </div>
                </div>

                {!editingStudent && (
                  <p className="text-white/40 text-sm">
                    Default password: student123 (student can change after login)
                  </p>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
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
                      editingStudent ? "Update Student" : "Create Student"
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
