"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, X, Clock, TrendingUp, Loader2, Calendar } from "lucide-react";
import StudentLayout from "../components/StudentLayout";

interface AttendanceRecord {
  date: string;
  class: string;
  time: string;
  status: string;
}

export default function AttendancePage() {
  const [loading, setLoading] = useState(true);
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceRecord[]>([]);
  const [stats, setStats] = useState({
    presentCount: 0,
    absentCount: 0,
    lateCount: 0,
    totalClasses: 0,
    attendanceRate: 0,
  });

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }

        // Fetch from dashboard endpoint which includes attendance data
        const response = await fetch("http://localhost:5000/api/students/me/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          
          // Transform to attendance history format
          const history = data.recentAttendance.map((record: any) => ({
            date: record.date,
            class: record.class,
            time: "",
            status: record.status,
          }));
          
          setAttendanceHistory(history);
          
          // Calculate stats
          const present = history.filter((a: AttendanceRecord) => a.status === "present").length;
          const absent = history.filter((a: AttendanceRecord) => a.status === "absent").length;
          const late = history.filter((a: AttendanceRecord) => a.status === "late").length;
          const total = history.length;
          
          setStats({
            presentCount: present + late,
            absentCount: absent,
            lateCount: late,
            totalClasses: total,
            attendanceRate: total > 0 ? Math.round(((present + late) / total) * 100) : 0,
          });
        }
      } catch (error) {
        console.error("Failed to fetch attendance:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, []);

  if (loading) {
    return (
      <StudentLayout title="Attendance" currentPath="/student-portal/attendance">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
          <span className="ml-3 text-white/60">Loading attendance...</span>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout title="Attendance" currentPath="/student-portal/attendance">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-serif text-white">My Attendance</h1>
          <p className="text-white/60">Track your class attendance</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-5 text-center"
          >
            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-3">
              <Check size={24} className="text-green-400" />
            </div>
            <p className="text-2xl font-serif text-white">{stats.presentCount}</p>
            <p className="text-white/50 text-sm">Present</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-5 text-center"
          >
            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-3">
              <X size={24} className="text-red-400" />
            </div>
            <p className="text-2xl font-serif text-white">{stats.absentCount}</p>
            <p className="text-white/50 text-sm">Absent</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-5 text-center"
          >
            <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-3">
              <Clock size={24} className="text-amber-400" />
            </div>
            <p className="text-2xl font-serif text-white">{stats.lateCount}</p>
            <p className="text-white/50 text-sm">Late</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-5 text-center"
          >
            <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-3">
              <TrendingUp size={24} className="text-blue-400" />
            </div>
            <p className="text-2xl font-serif text-white">{stats.attendanceRate}%</p>
            <p className="text-white/50 text-sm">Rate</p>
          </motion.div>
        </div>

        {/* Attendance History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-6"
        >
          <h2 className="text-lg font-serif text-white mb-4">Attendance History</h2>
          
          {attendanceHistory.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-white/20 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">No Attendance Records</h3>
              <p className="text-white/60">
                Your attendance records will appear here once you start attending classes.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-white/40 text-sm border-b border-white/5">
                    <th className="text-left py-3 px-4">Date</th>
                    <th className="text-left py-3 px-4">Class</th>
                    <th className="text-left py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceHistory.map((record, index) => (
                    <tr key={index} className="border-b border-white/5 hover:bg-background-light">
                      <td className="py-3 px-4 text-white/60">{record.date}</td>
                      <td className="py-3 px-4 text-white">{record.class}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          record.status === "present"
                            ? "bg-green-500/10 text-green-400"
                            : record.status === "late"
                            ? "bg-amber-500/10 text-amber-400"
                            : "bg-red-500/10 text-red-400"
                        }`}>
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </StudentLayout>
  );
}
