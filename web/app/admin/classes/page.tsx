"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Filter, Edit, Trash2, Users, Clock, Loader2, ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { showSuccess, showError, showConfirm } from "@/lib/alerts";

interface DanceClass {
  id: number;
  name: string;
  style: string;
  styleId: number;
  instructor: string;
  instructorId: number;
  schedule: string;
  days: string[];
  startTime: string;
  endTime: string;
  students: number;
  fee: number;
  status: string;
  level: string;
  maxStudents: number;
  classId: number;
}

interface ClassOption {
  id: number;
  name: string;
  danceStyle: { name: string };
}

interface InstructorOption {
  id: number;
  user: { firstName: string; lastName: string };
}

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];

export default function ClassesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [classes, setClasses] = useState<DanceClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState<DanceClass | null>(null);
  const [saving, setSaving] = useState(false);
  
  // Options for dropdowns
  const [classOptions, setClassOptions] = useState<ClassOption[]>([]);
  const [instructorOptions, setInstructorOptions] = useState<InstructorOption[]>([]);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    classId: "",
    instructorId: "",
    days: [] as string[],
    startTime: "",
    endTime: "",
    maxStudents: 15,
    monthlyFee: 2000,
  });

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/batches", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        const formattedClasses = (data.batches || []).map((batch: any) => {
          let daysArray: string[] = [];
          let daysStr = "TBD";
          try {
            daysArray = typeof batch.days === "string" ? JSON.parse(batch.days) : batch.days || [];
            if (Array.isArray(daysArray) && daysArray.length > 0) {
              daysStr = daysArray.map((d: string) => d.slice(0, 3)).join(", ");
            }
          } catch {}
          
          return {
            id: batch.id,
            name: batch.name || batch.class?.name || "Unknown",
            style: batch.class?.danceStyle?.name || "Dance",
            styleId: batch.class?.danceStyle?.id || 0,
            instructor: batch.instructor?.user ? 
              `${batch.instructor.user.firstName} ${batch.instructor.user.lastName}` : "TBD",
            instructorId: batch.instructorId || 0,
            schedule: `${daysStr} ${batch.startTime || ""}`.trim() || "TBD",
            days: daysArray,
            startTime: batch.startTime || "",
            endTime: batch.endTime || "",
            students: batch._count?.enrollments || 0,
            fee: batch.monthlyFee || 0,
            status: batch.isActive ? "active" : "inactive",
            level: batch.level || batch.class?.level || "All Levels",
            maxStudents: batch.maxStudents || 15,
            classId: batch.classId || 0,
          };
        });
        setClasses(formattedClasses);
      }
    } catch (error) {
      console.error("Error fetching classes:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    const token = localStorage.getItem("token");
    
    // Fetch classes (dance types)
    const classRes = await fetch("http://localhost:5000/api/classes", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (classRes.ok) {
      const data = await classRes.json();
      setClassOptions(data.classes || []);
    }

    // Fetch instructors
    const instructorRes = await fetch("http://localhost:5000/api/instructors", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (instructorRes.ok) {
      const data = await instructorRes.json();
      setInstructorOptions(data.instructors || []);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchOptions();
  }, []);

  const filteredClasses = classes.filter(
    (c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           c.style.toLowerCase().includes(searchQuery.toLowerCase()) ||
           c.instructor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAddModal = () => {
    setEditingClass(null);
    setFormData({
      name: "",
      classId: "",
      instructorId: "",
      days: [],
      startTime: "",
      endTime: "",
      maxStudents: 15,
      monthlyFee: 2000,
    });
    setShowModal(true);
  };

  const openEditModal = (cls: DanceClass) => {
    setEditingClass(cls);
    setFormData({
      name: cls.name,
      classId: String(cls.classId),
      instructorId: String(cls.instructorId),
      days: cls.days,
      startTime: cls.startTime,
      endTime: cls.endTime,
      maxStudents: cls.maxStudents,
      monthlyFee: cls.fee,
    });
    setShowModal(true);
  };

  const handleDayToggle = (day: string) => {
    setFormData(prev => ({
      ...prev,
      days: prev.days.includes(day) 
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.classId || !formData.instructorId || formData.days.length === 0) {
      showError("Missing Fields", "Please fill in all required fields");
      return;
    }

    setSaving(true);
    const token = localStorage.getItem("token");

    try {
      const url = editingClass 
        ? `http://localhost:5000/api/batches/${editingClass.id}`
        : "http://localhost:5000/api/batches";
      
      const method = editingClass ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          classId: formData.classId,
          instructorId: formData.instructorId,
          days: formData.days,
          startTime: formData.startTime,
          endTime: formData.endTime,
          maxStudents: formData.maxStudents,
          monthlyFee: formData.monthlyFee,
        }),
      });

      if (response.ok) {
        showSuccess(
          editingClass ? "Class Updated!" : "Class Created!",
          editingClass ? "The class has been updated successfully." : "The new class has been added."
        );
        setShowModal(false);
        fetchClasses();
      } else {
        const errorData = await response.json();
        showError("Error", errorData.error || "Failed to save class");
      }
    } catch (error) {
      showError("Error", "Failed to save class. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cls: DanceClass) => {
    const confirmed = await showConfirm(
      "Delete Class?",
      `Are you sure you want to delete "${cls.name}"? ${cls.students > 0 ? "This class has enrolled students and will be deactivated instead." : ""}`,
      "Delete",
      "Cancel"
    );

    if (confirmed) {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch(`http://localhost:5000/api/batches/${cls.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          showSuccess("Deleted!", "The class has been removed.");
          fetchClasses();
        } else {
          const errorData = await response.json();
          showError("Error", errorData.error || "Failed to delete class");
        }
      } catch (error) {
        showError("Error", "Failed to delete class. Please try again.");
      }
    }
  };

  return (
    <AdminLayout title="Classes" currentPath="/admin/classes">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">Classes</h1>
            <p className="text-white/60">Manage dance classes and batches</p>
          </div>
          <button 
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all"
          >
            <Plus size={18} />
            Add Class
          </button>
        </div>

        {/* Search */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              placeholder="Search classes, styles, or instructors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-background-card border border-white/10 rounded-xl text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-primary-400"
            />
          </div>
        </div>

        {/* Classes Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-background-light">
                <tr className="text-white/60 text-sm text-left">
                  <th className="px-6 py-4 font-medium">Class Name</th>
                  <th className="px-6 py-4 font-medium">Style</th>
                  <th className="px-6 py-4 font-medium">Instructor</th>
                  <th className="px-6 py-4 font-medium">Schedule</th>
                  <th className="px-6 py-4 font-medium">Students</th>
                  <th className="px-6 py-4 font-medium">Fee</th>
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
                        <span className="text-white/40">Loading classes...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredClasses.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-white/40">
                      {classes.length === 0 ? (
                        <div>
                          <p className="mb-2">No classes created yet</p>
                          <button onClick={openAddModal} className="text-primary-400 hover:underline">
                            Create your first class
                          </button>
                        </div>
                      ) : (
                        "No classes match your search"
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredClasses.map((cls) => (
                    <tr key={cls.id} className="hover:bg-white/[0.02]">
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-white font-medium">{cls.name}</p>
                          <p className="text-white/40 text-sm">{cls.level}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-primary-400/10 text-primary-400 text-xs rounded-full">
                          {cls.style}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-white/80">{cls.instructor}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-white/60 text-sm">
                          <Clock size={14} />
                          <span>{cls.schedule}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-white/60">
                          <Users size={14} />
                          <span>{cls.students}/{cls.maxStudents}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-white font-medium">₹{cls.fee}/mo</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          cls.status === "active" ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
                        }`}>
                          {cls.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => openEditModal(cls)}
                            className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white transition-colors"
                          >
                            <Edit size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(cls)}
                            className="p-2 hover:bg-red-500/10 rounded-lg text-white/40 hover:text-red-400 transition-colors"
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
              Showing {filteredClasses.length} of {classes.length} classes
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
                  {editingClass ? "Edit Class" : "Add New Class"}
                </h2>
                <button onClick={() => setShowModal(false)} className="text-white/40 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Batch Name */}
                <div>
                  <label className="block text-white/60 text-sm mb-2">Batch Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Kathak - Morning Batch"
                    className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                  />
                </div>

                {/* Class Type */}
                <div>
                  <label className="block text-white/60 text-sm mb-2">Class Type *</label>
                  <select
                    value={formData.classId}
                    onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                    className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                  >
                    <option value="">Select a class type</option>
                    {classOptions.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} ({cls.danceStyle?.name})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Instructor */}
                <div>
                  <label className="block text-white/60 text-sm mb-2">Instructor *</label>
                  <select
                    value={formData.instructorId}
                    onChange={(e) => setFormData({ ...formData, instructorId: e.target.value })}
                    className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                  >
                    <option value="">Select an instructor</option>
                    {instructorOptions.map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {inst.user?.firstName} {inst.user?.lastName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Days */}
                <div>
                  <label className="block text-white/60 text-sm mb-2">Days *</label>
                  <div className="flex flex-wrap gap-2">
                    {DAYS.map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleDayToggle(day)}
                        className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                          formData.days.includes(day)
                            ? "bg-primary-400 text-background"
                            : "bg-background text-white/60 border border-white/10 hover:border-white/20"
                        }`}
                      >
                        {day.slice(0, 3)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Start Time *</label>
                    <input
                      type="time"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                    />
                  </div>
                  <div>
                    <label className="block text-white/60 text-sm mb-2">End Time *</label>
                    <input
                      type="time"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                    />
                  </div>
                </div>

                {/* Max Students & Fee */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Max Students</label>
                    <input
                      type="number"
                      value={formData.maxStudents}
                      onChange={(e) => setFormData({ ...formData, maxStudents: parseInt(e.target.value) || 15 })}
                      min={1}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                    />
                  </div>
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Monthly Fee (₹)</label>
                    <input
                      type="number"
                      value={formData.monthlyFee}
                      onChange={(e) => setFormData({ ...formData, monthlyFee: parseInt(e.target.value) || 0 })}
                      min={0}
                      className="w-full px-4 py-2.5 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                    />
                  </div>
                </div>

                {/* Submit Buttons */}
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
                      editingClass ? "Update Class" : "Create Class"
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
