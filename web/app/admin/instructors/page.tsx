"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Mail,
  Phone,
  Loader2,
  Search,
  Edit,
  Trash2,
  Users,
  BookOpen,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { showSuccess, showError, showConfirm } from "@/lib/alerts";

interface Instructor {
  id: number;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specializations: string[];
  experience: number;
  bio: string;
  classes: number;
  students: number;
  status: string;
}

export default function InstructorsPage() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bio: "",
    experience: 0,
    specializations: [] as string[],
  });

  const [newSpecialization, setNewSpecialization] = useState("");

  const fetchInstructors = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/instructors", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        const formattedInstructors = (data.instructors || []).map((inst: any) => ({
          id: inst.id,
          name: `${inst.user?.firstName || ""} ${inst.user?.lastName || ""}`.trim(),
          firstName: inst.user?.firstName || "",
          lastName: inst.user?.lastName || "",
          email: inst.user?.email || "",
          phone: inst.user?.phone || "",
          specializations: inst.specializations ? (typeof inst.specializations === "string" ? JSON.parse(inst.specializations) : inst.specializations) : [],
          experience: inst.experience || 0,
          bio: inst.bio || "",
          classes: inst.batches?.length || 0,
          students: inst.batches?.reduce((sum: number, b: any) => sum + (b._count?.enrollments || 0), 0) || 0,
          status: inst.user?.status || "ACTIVE",
        }));
        setInstructors(formattedInstructors);
      }
    } catch (error) {
      console.error("Error fetching instructors:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstructors();
  }, []);

  const filteredInstructors = instructors.filter(
    (i) =>
      i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.specializations.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const openAddModal = () => {
    setEditingInstructor(null);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      bio: "",
      experience: 0,
      specializations: [],
    });
    setShowModal(true);
  };

  const openEditModal = (instructor: Instructor) => {
    setEditingInstructor(instructor);
    setFormData({
      firstName: instructor.firstName,
      lastName: instructor.lastName,
      email: instructor.email,
      phone: instructor.phone,
      bio: instructor.bio,
      experience: instructor.experience,
      specializations: instructor.specializations,
    });
    setShowModal(true);
  };

  const addSpecialization = () => {
    if (newSpecialization.trim() && !formData.specializations.includes(newSpecialization.trim())) {
      setFormData({
        ...formData,
        specializations: [...formData.specializations, newSpecialization.trim()],
      });
      setNewSpecialization("");
    }
  };

  const removeSpecialization = (spec: string) => {
    setFormData({
      ...formData,
      specializations: formData.specializations.filter((s) => s !== spec),
    });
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
      if (editingInstructor) {
        // Update instructor
        const response = await fetch(`http://localhost:5000/api/instructors/${editingInstructor.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            bio: formData.bio,
            experience: formData.experience,
            specializations: JSON.stringify(formData.specializations),
          }),
        });

        if (response.ok) {
          showSuccess("Instructor Updated!", "The instructor information has been updated.");
          setShowModal(false);
          fetchInstructors();
        } else {
          const errorData = await response.json();
          showError("Error", errorData.error || "Failed to update instructor");
        }
      } else {
        // Create instructor
        const response = await fetch("http://localhost:5000/api/instructors", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            email: formData.email,
            firstName: formData.firstName,
            lastName: formData.lastName,
            phone: formData.phone,
            bio: formData.bio,
            experience: formData.experience,
            specializations: formData.specializations,
          }),
        });

        if (response.ok) {
          showSuccess("Instructor Created!", "The new instructor has been added.");
          setShowModal(false);
          fetchInstructors();
        } else {
          const errorData = await response.json();
          showError("Error", errorData.error || "Failed to create instructor");
        }
      }
    } catch (error) {
      showError("Error", "Failed to save instructor. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (instructor: Instructor) => {
    const confirmed = await showConfirm(
      "Delete Instructor?",
      `Are you sure you want to delete "${instructor.name}"? ${instructor.classes > 0 ? "This instructor has active classes and will be deactivated instead." : ""}`,
      "Delete",
      "Cancel"
    );

    if (confirmed) {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(`http://localhost:5000/api/instructors/${instructor.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          showSuccess("Deleted!", "The instructor has been removed.");
          fetchInstructors();
        } else {
          const errorData = await response.json();
          showError("Error", errorData.error || "Failed to delete instructor");
        }
      } catch (error) {
        showError("Error", "Failed to delete instructor. Please try again.");
      }
    }
  };

  return (
    <AdminLayout title="Instructors" currentPath="/admin/instructors">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">Instructors</h1>
            <p className="text-white/60">Manage dance instructors</p>
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all"
          >
            <Plus size={18} />
            Add Instructor
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search instructors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-background-card border border-white/10 rounded-xl text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-primary-400"
          />
        </div>

        {/* Instructors Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-background-light">
                <tr className="text-white/60 text-sm text-left">
                  <th className="px-6 py-4 font-medium">Instructor</th>
                  <th className="px-6 py-4 font-medium">Contact</th>
                  <th className="px-6 py-4 font-medium">Specializations</th>
                  <th className="px-6 py-4 font-medium">Experience</th>
                  <th className="px-6 py-4 font-medium">Classes</th>
                  <th className="px-6 py-4 font-medium">Students</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center">
                      <div className="flex items-center justify-center gap-3">
                        <Loader2 className="w-5 h-5 text-primary-400 animate-spin" />
                        <span className="text-white/40">Loading instructors...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredInstructors.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-white/40">
                      {instructors.length === 0 ? (
                        <div>
                          <p className="mb-2">No instructors registered yet</p>
                          <button onClick={openAddModal} className="text-primary-400 hover:underline">
                            Add your first instructor
                          </button>
                        </div>
                      ) : (
                        "No instructors match your search"
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredInstructors.map((instructor) => (
                    <tr key={instructor.id} className="hover:bg-white/[0.02]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-background font-bold">
                            {instructor.name[0] || "I"}
                          </div>
                          <span className="text-white font-medium">{instructor.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center gap-2 text-white/60">
                            <Mail size={12} />
                            <span className="truncate max-w-[150px]">{instructor.email || "N/A"}</span>
                          </div>
                          <div className="flex items-center gap-2 text-white/60">
                            <Phone size={12} />
                            <span>{instructor.phone || "N/A"}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {instructor.specializations.slice(0, 2).map((spec, i) => (
                            <span key={i} className="px-2 py-0.5 bg-primary-400/10 text-primary-400 text-xs rounded-full">
                              {spec}
                            </span>
                          ))}
                          {instructor.specializations.length > 2 && (
                            <span className="px-2 py-0.5 bg-white/10 text-white/60 text-xs rounded-full">
                              +{instructor.specializations.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-white/80">{instructor.experience} yrs</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-white/60">
                          <BookOpen size={14} />
                          <span>{instructor.classes}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-white/60">
                          <Users size={14} />
                          <span>{instructor.students}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            instructor.status === "ACTIVE"
                              ? "bg-green-500/10 text-green-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {instructor.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEditModal(instructor)}
                            className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(instructor)}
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

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-white/5 flex items-center justify-between">
            <p className="text-white/40 text-sm">
              Showing {filteredInstructors.length} of {instructors.length} instructors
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
                  {editingInstructor ? "Edit Instructor" : "Add New Instructor"}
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
                      disabled={!!editingInstructor}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Last Name *</label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      disabled={!!editingInstructor}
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
                    disabled={!!editingInstructor}
                    className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-white/60 text-sm mb-2">Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    disabled={!!editingInstructor}
                    className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-white/60 text-sm mb-2">Experience (years)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                  />
                </div>

                <div>
                  <label className="block text-white/60 text-sm mb-2">Bio</label>
                  <textarea
                    rows={3}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                  />
                </div>

                <div>
                  <label className="block text-white/60 text-sm mb-2">Specializations</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={newSpecialization}
                      onChange={(e) => setNewSpecialization(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSpecialization())}
                      placeholder="Add a specialization..."
                      className="flex-1 px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                    />
                    <button
                      type="button"
                      onClick={addSpecialization}
                      className="px-4 py-2.5 bg-white/10 text-white rounded-xl hover:bg-white/20"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.specializations.map((spec, i) => (
                      <span
                        key={i}
                        className="flex items-center gap-1 px-3 py-1 bg-primary-400/10 text-primary-400 rounded-full text-sm"
                      >
                        {spec}
                        <button type="button" onClick={() => removeSpecialization(spec)} className="hover:text-white">
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {!editingInstructor && (
                  <p className="text-white/40 text-sm">Default password: instructor123 (instructor can change after login)</p>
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
                    ) : editingInstructor ? (
                      "Update Instructor"
                    ) : (
                      "Create Instructor"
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
