"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Check, X, Clock, Users, ChevronLeft, ChevronRight } from "lucide-react";
import AdminLayout from "../components/AdminLayout";

const batches = [
  { id: 1, name: "Kathak Beginners - Morning", time: "10:00 AM", instructor: "Varsha" },
  { id: 2, name: "Bollywood - Evening", time: "7:00 PM", instructor: "Rupesh" },
  { id: 3, name: "Zumba Fitness", time: "7:00 AM", instructor: "Varsha" },
  { id: 4, name: "Kids Dance", time: "11:00 AM", instructor: "Varsha" },
];

const students = [
  { id: 1, name: "Priya Patel", status: "present" },
  { id: 2, name: "Rahul Sharma", status: "present" },
  { id: 3, name: "Sneha Gupta", status: "absent" },
  { id: 4, name: "Amit Kumar", status: "present" },
  { id: 5, name: "Ananya Singh", status: "late" },
  { id: 6, name: "Rohan Mehta", status: "present" },
  { id: 7, name: "Kavya Nair", status: "present" },
  { id: 8, name: "Arjun Singh", status: "absent" },
];

export default function AttendancePage() {
  const [selectedBatch, setSelectedBatch] = useState(batches[0]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendance, setAttendance] = useState(students);

  const toggleStatus = (id: number) => {
    setAttendance(prev =>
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

  const presentCount = attendance.filter(s => s.status === "present").length;
  const absentCount = attendance.filter(s => s.status === "absent").length;
  const lateCount = attendance.filter(s => s.status === "late").length;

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
            {batches.map((batch) => (
              <button
                key={batch.id}
                onClick={() => setSelectedBatch(batch)}
                className={`w-full text-left p-4 rounded-xl transition-all ${
                  selectedBatch.id === batch.id
                    ? "bg-primary-400/10 border border-primary-400/30"
                    : "bg-background-card border border-white/5 hover:border-white/10"
                }`}
              >
                <p className={`font-medium ${selectedBatch.id === batch.id ? "text-primary-400" : "text-white"}`}>
                  {batch.name}
                </p>
                <p className="text-white/40 text-sm">{batch.time} • {batch.instructor}</p>
              </button>
            ))}
          </div>

          {/* Attendance Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-3 card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-medium text-white">{selectedBatch.name}</h2>
                <p className="text-white/40 text-sm">{new Date(selectedDate).toDateString()}</p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-white/60">Present: {presentCount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-white/60">Absent: {absentCount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="text-white/60">Late: {lateCount}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {attendance.map((student) => (
                <div
                  key={student.id}
                  className={`flex items-center justify-between p-4 rounded-xl border ${
                    student.status === "present"
                      ? "bg-green-500/5 border-green-500/20"
                      : student.status === "absent"
                      ? "bg-red-500/5 border-red-500/20"
                      : "bg-amber-500/5 border-amber-500/20"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-background-light flex items-center justify-center text-white font-medium">
                      {student.name[0]}
                    </div>
                    <span className="text-white font-medium">{student.name}</span>
                  </div>
                  <button
                    onClick={() => toggleStatus(student.id)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      student.status === "present"
                        ? "bg-green-500/20 text-green-400"
                        : student.status === "absent"
                        ? "bg-red-500/20 text-red-400"
                        : "bg-amber-500/20 text-amber-400"
                    }`}
                  >
                    {student.status.charAt(0).toUpperCase() + student.status.slice(1)}
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end mt-6 pt-6 border-t border-white/5">
              <button className="px-6 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all">
                Save Attendance
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  );
}

