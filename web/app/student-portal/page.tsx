"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  CreditCard,
  UserCheck,
  Clock,
  ChevronRight,
  Bell,
  Loader2,
} from "lucide-react";
import StudentLayout from "./components/StudentLayout";

interface DashboardData {
  enrolledClasses: number;
  attendancePercent: number;
  classesThisMonth: number;
  duePayment: number;
  upcomingClasses: { time: string; name: string; instructor: string; room: string }[];
  recentAttendance: { date: string; class: string; status: string }[];
}

export default function StudentDashboard() {
  const [user, setUser] = useState<{ firstName: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    enrolledClasses: 0,
    attendancePercent: 0,
    classesThisMonth: 0,
    duePayment: 0,
    upcomingClasses: [],
    recentAttendance: [],
  });

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }

    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }

        const response = await fetch("http://localhost:5000/api/students/me/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setDashboardData(data);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const stats = [
    { label: "Enrolled Classes", value: String(dashboardData.enrolledClasses), icon: BookOpen, color: "bg-blue-500/10 text-blue-400" },
    { label: "This Month", value: String(dashboardData.classesThisMonth), subtitle: "classes attended", icon: Calendar, color: "bg-purple-500/10 text-purple-400" },
    { label: "Attendance", value: `${dashboardData.attendancePercent}%`, subtitle: "this month", icon: UserCheck, color: "bg-green-500/10 text-green-400" },
    { label: "Due Payment", value: dashboardData.duePayment > 0 ? `₹${dashboardData.duePayment.toLocaleString()}` : "₹0", subtitle: "", icon: CreditCard, color: "bg-amber-500/10 text-amber-400" },
  ];

  return (
    <StudentLayout title="Dashboard" currentPath="/student-portal">
      <div className="space-y-6">
        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl font-serif text-white mb-1">
            Welcome back, <span className="text-blue-400">{user?.firstName || "Student"}</span>! 👋
          </h1>
          <p className="text-white/60">Here&apos;s your dance journey overview.</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card p-5"
            >
              <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3`}>
                <stat.icon size={20} />
              </div>
              <p className="text-2xl font-serif text-white mb-1">{stat.value}</p>
              <p className="text-white/50 text-sm">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Classes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-serif text-white">Upcoming Classes</h2>
              <Link href="/student-portal/classes" className="text-blue-400 text-sm hover:underline flex items-center gap-1">
                View All <ChevronRight size={14} />
              </Link>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 text-primary-400 animate-spin" />
              </div>
            ) : dashboardData.upcomingClasses.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-white/20 mx-auto mb-3" />
                <p className="text-white/40 text-sm">No upcoming classes</p>
                <Link href="/student-portal/explore" className="text-blue-400 text-sm hover:underline mt-2 inline-block">
                  Explore classes to enroll
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {dashboardData.upcomingClasses.map((cls, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 bg-background-light rounded-xl">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                      <Clock size={20} className="text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium">{cls.name}</p>
                      <p className="text-white/40 text-sm">{cls.instructor} • {cls.room}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white/60 text-sm">{cls.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Recent Attendance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-serif text-white">Recent Attendance</h2>
              <Link href="/student-portal/attendance" className="text-blue-400 text-sm hover:underline flex items-center gap-1">
                View All <ChevronRight size={14} />
              </Link>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 text-primary-400 animate-spin" />
              </div>
            ) : dashboardData.recentAttendance.length === 0 ? (
              <div className="text-center py-8">
                <UserCheck className="w-12 h-12 text-white/20 mx-auto mb-3" />
                <p className="text-white/40 text-sm">No attendance records yet</p>
                <p className="text-white/30 text-xs mt-1">Records will appear once you attend classes</p>
              </div>
            ) : (
              <div className="space-y-2">
                {dashboardData.recentAttendance.map((record, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-xl hover:bg-background-light">
                    <div className="flex items-center gap-3">
                      <span className="text-white/40 text-sm w-16">{record.date}</span>
                      <span className="text-white">{record.class}</span>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      record.status === "present"
                        ? "bg-green-500/10 text-green-400"
                        : record.status === "late"
                        ? "bg-amber-500/10 text-amber-400"
                        : "bg-red-500/10 text-red-400"
                    }`}>
                      {record.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-6"
        >
          <h2 className="text-lg font-serif text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link href="/student-portal/payments" className="p-4 bg-background-light rounded-xl hover:bg-white/5 transition-all text-center">
              <CreditCard size={24} className="text-blue-400 mx-auto mb-2" />
              <p className="text-white text-sm">Pay Fees</p>
            </Link>
            <Link href="/student-portal/schedule" className="p-4 bg-background-light rounded-xl hover:bg-white/5 transition-all text-center">
              <Calendar size={24} className="text-purple-400 mx-auto mb-2" />
              <p className="text-white text-sm">View Schedule</p>
            </Link>
            <Link href="/student-portal/attendance" className="p-4 bg-background-light rounded-xl hover:bg-white/5 transition-all text-center">
              <UserCheck size={24} className="text-green-400 mx-auto mb-2" />
              <p className="text-white text-sm">Attendance</p>
            </Link>
            <Link href="/student-portal/profile" className="p-4 bg-background-light rounded-xl hover:bg-white/5 transition-all text-center">
              <Bell size={24} className="text-amber-400 mx-auto mb-2" />
              <p className="text-white text-sm">Notifications</p>
            </Link>
          </div>
        </motion.div>
      </div>
    </StudentLayout>
  );
}
