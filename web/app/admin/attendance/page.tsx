"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Calendar, Check, X, Clock, Users, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { showSuccessToast, showErrorToast } from "@/lib/alerts";

interface Batch {
  id: number;
  name: string;
  time: string;
  instructor: string;
}

interface Student {
  id: number;
  name: string;
  status: string;
}

export default function AttendancePage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:5000/api/batches", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          const formattedBatches = (data.batches || []).map((b: any) => {
            const [hours] = (b.startTime || "00:00").split(":");
            const hour = parseInt(hours);
            const ampm = hour >= 12 ? "PM" : "AM";
            const hour12 = hour % 12 || 12;
            return {
              id: b.id,
              name: `${b.class?.danceStyle?.name || b.class?.name || "Dance"} - ${b.name || "Batch"}`,
              time: `${hour12}:${(b.startTime || "00:00").split(":")[1]} ${ampm}`,
              instructor: b.instructor?.user?.firstName || "TBD",
            };
          });
          setBatches(formattedBatches);
          if (formattedBatches.length > 0) {
            setSelectedBatch(formattedBatches[0]);
          }
        }
      } catch (error) {
        console.error("Error fetching batches:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBatches();
  }, []);

  useEffect(() => {
    if (selectedBatch) {
      fetchStudentsForBatch(selectedBatch.id);
    }
  }, [selectedBatch, selectedDate]);

  const fetchStudentsForBatch = async (batchId: number) => {
    setLoadingStudents(true);
    try {
      const token = localStorage.getItem("token");
      // Fetch enrollments for this batch
      const response = await fetch(`http://localhost:5000/api/batches/${batchId}/enrollments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        const studentList = (data.enrollments || []).map((e: any) => ({
          id: e.student?.id || e.id,
          name: `${e.student?.user?.firstName || ""} ${e.student?.user?.lastName || ""}`.trim() || "Student",
          status: "present", // Default status
        }));
        setStudents(studentList);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      setStudents([]);
    } finally {
      setLoadingStudents(false);
    }
  };

  const toggleStatus = (id: number) => {
    setStudents(prev =>
      prev.map(s => {
        if (s.id === id) {
          const statusOrder = ["present", "absent", "late"];
          const currentIndex = statusOrder.indexOf(s.status);
          const nextIndex = (currentIndex + 1) % statusOrder.length;
          return { ...s, status: statusOrder[nextIndex] };
        }
        return s;
      })
    );
  };

  const handleSaveAttendance = async () => {
    if (!selectedBatch) return;
    try {
      const token = localStorage.getItem("token");
      const attendanceData = students.map(s => ({
        studentId: s.id,
        batchId: selectedBatch.id,
        date: selectedDate,
        status: s.status.toUpperCase(),
      }));

      const response = await fetch("http://localhost:5000/api/attendance/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ attendance: attendanceData }),
      });

      if (response.ok) {
        showSuccessToast("Attendance saved successfully!");
      } else {
        showErrorToast("Failed to save attendance");
      }
    } catch (error) {
      console.error("Error saving attendance:", error);
      showErrorToast("Failed to save attendance");
    }
  };

  const presentCount = students.filter(s => s.status === "present").length;
  const absentCount = students.filter(s => s.status === "absent").length;
  const lateCount = students.filter(s => s.status === "late").length;

  if (loading) {
    return (
      <AdminLayout title="Attendance" currentPath="/admin/attendance">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
          <span className="ml-3 text-white/60">Loading batches...</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Attendance" currentPath="/admin/attendance">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">Attendance</h1>
            <p className="text-white/60">Mark and track student attendance</p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2 bg-background-card border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-primary-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Batch Selection */}
          <div className="lg:col-span-1 space-y-3">
            <h3 className="text-white/60 text-sm font-medium mb-2">Select Batch</h3>
            {batches.length === 0 ? (
              <p className="text-white/40 text-sm">No batches found</p>
            ) : (
              batches.map((batch) => (
                <button
                  key={batch.id}
                  onClick={() => setSelectedBatch(batch)}
                  className={`w-full text-left p-4 rounded-xl transition-all ${
                    selectedBatch?.id === batch.id
                      ? "bg-primary-400/10 border border-primary-400/30"
                      : "bg-background-card border border-white/5 hover:border-white/10"
                  }`}
                >
                  <p className="text-white font-medium text-sm">{batch.name}</p>
                  <p className="text-white/40 text-xs mt-1">{batch.time} • {batch.instructor}</p>
                </button>
              ))
            )}
          </div>

          {/* Attendance List */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-serif text-white">{selectedBatch?.name || "Select a batch"}</h2>
                  <p className="text-white/40 text-sm">{new Date(selectedDate).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
                </div>
                <div className="flex gap-4 text-sm">
                  <span className="text-green-400">Present: {presentCount}</span>
                  <span className="text-red-400">Absent: {absentCount}</span>
                  <span className="text-amber-400">Late: {lateCount}</span>
                </div>
              </div>

              {loadingStudents ? (
                <div className="text-center py-8 text-white/40">Loading students...</div>
              ) : students.length === 0 ? (
                <div className="text-center py-8 text-white/40">No students enrolled in this batch</div>
              ) : (
                <div className="space-y-2">
                  {students.map((student, index) => (
                    <motion.div
                      key={student.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-background-light"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400/50 to-primary-600/50 flex items-center justify-center text-white text-sm font-medium">
                          {student.name[0]}
                        </div>
                        <span className="text-white">{student.name}</span>
                      </div>
                      <button
                        onClick={() => toggleStatus(student.id)}
                        className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                          student.status === "present"
                            ? "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                            : student.status === "absent"
                            ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                            : "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                        }`}
                      >
                        {student.status}
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}

              {students.length > 0 && (
                <div className="mt-6 pt-6 border-t border-white/5 flex justify-end">
                  <button 
                    onClick={handleSaveAttendance}
                    className="px-6 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all"
                  >
                    Save Attendance
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
