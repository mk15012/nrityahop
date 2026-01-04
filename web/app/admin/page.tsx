"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Users,
  BookOpen,
  CreditCard,
  UserCheck,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  MoreVertical,
  Loader2,
  Calendar,
} from "lucide-react";
import AdminLayout from "./components/AdminLayout";

interface DashboardData {
  students: { total: number; active: number; newThisMonth: number };
  instructors: number;
  classes: { total: number; activeBatches: number };
  revenue: { thisMonth: number; lastMonth: number; growth: number };
  attendance: { today: number };
  todayClasses: { time: string; name: string; instructor: string; students: number; status: string }[];
  recentEnrollments: { name: string; class: string; date: string; avatar: string }[];
  pendingPayments: { name: string; amount: number; dueDate: string; overdue: boolean }[];
}

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData | null>(null);
  const [user, setUser] = useState<{ firstName: string } | null>(null);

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

        const response = await fetch("http://localhost:5000/api/dashboard/admin", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const dashboardData = await response.json();
          setData(dashboardData);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const stats = data ? [
    {
      label: "Total Students",
      value: String(data.students.total),
      change: data.students.newThisMonth > 0 ? `+${data.students.newThisMonth} new` : "No new",
      trend: data.students.newThisMonth > 0 ? "up" : "neutral",
      icon: Users,
      color: "bg-blue-500/10 text-blue-400",
    },
    {
      label: "Classes Today",
      value: String(data.todayClasses.length),
      change: `${data.classes.activeBatches} batches`,
      trend: "neutral",
      icon: BookOpen,
      color: "bg-purple-500/10 text-purple-400",
    },
    {
      label: "Revenue (Month)",
      value: data.revenue.thisMonth > 0 ? `₹${(data.revenue.thisMonth / 1000).toFixed(1)}K` : "₹0",
      change: data.revenue.growth !== 0 ? `${data.revenue.growth > 0 ? "+" : ""}${data.revenue.growth}%` : "No data",
      trend: data.revenue.growth > 0 ? "up" : data.revenue.growth < 0 ? "down" : "neutral",
      icon: CreditCard,
      color: "bg-green-500/10 text-green-400",
    },
    {
      label: "Attendance Today",
      value: String(data.attendance.today),
      change: "present",
      trend: "neutral",
      icon: UserCheck,
      color: "bg-amber-500/10 text-amber-400",
    },
  ] : [];

  if (loading) {
    return (
      <AdminLayout title="Dashboard" currentPath="/admin">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
          <span className="ml-3 text-white/60">Loading dashboard...</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Dashboard" currentPath="/admin">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-2xl font-serif text-white mb-1">
          Welcome, <span className="text-primary-400">{user?.firstName || "Admin"}</span>! ☀️
        </h1>
        <p className="text-white/60">Here&apos;s what&apos;s happening at Nritya Hop today.</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="card p-5"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center`}>
                <stat.icon size={20} />
              </div>
              <div className={`flex items-center gap-1 text-sm ${
                stat.trend === "up" ? "text-green-400" : stat.trend === "down" ? "text-red-400" : "text-white/50"
              }`}>
                {stat.trend === "up" && <ArrowUpRight size={14} />}
                {stat.trend === "down" && <ArrowDownRight size={14} />}
                {stat.change}
              </div>
            </div>
            <p className="text-2xl font-serif text-white mb-1">{stat.value}</p>
            <p className="text-white/50 text-sm">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Classes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-serif text-white">Today&apos;s Classes</h2>
            <Link href="/admin/schedule" className="text-primary-400 text-sm hover:underline flex items-center gap-1">
              View All <ChevronRight size={14} />
            </Link>
          </div>
          
          {data?.todayClasses.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-white/20 mx-auto mb-3" />
              <p className="text-white/40">No classes scheduled for today</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-white/40 text-sm text-left">
                    <th className="pb-3 font-medium">Time</th>
                    <th className="pb-3 font-medium">Class</th>
                    <th className="pb-3 font-medium">Instructor</th>
                    <th className="pb-3 font-medium">Students</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data?.todayClasses.map((cls, index) => (
                    <tr key={index} className="hover:bg-white/[0.02]">
                      <td className="py-3 text-white/70">{cls.time}</td>
                      <td className="py-3 text-white font-medium">{cls.name}</td>
                      <td className="py-3 text-white/70">{cls.instructor}</td>
                      <td className="py-3 text-white/70">{cls.students}</td>
                      <td className="py-3">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-white/10 text-white/60">
                          {cls.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <button className="p-1.5 hover:bg-white/5 rounded-lg">
                          <MoreVertical size={16} className="text-white/40" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Recent Enrollments */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6"
          >
            <h2 className="text-lg font-serif text-white mb-4">Recent Enrollments</h2>
            {data?.recentEnrollments.length === 0 ? (
              <p className="text-white/40 text-sm text-center py-4">No recent enrollments</p>
            ) : (
              <div className="space-y-3">
                {data?.recentEnrollments.map((student, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400/50 to-primary-600/50 flex items-center justify-center text-white text-sm font-medium">
                      {student.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{student.name}</p>
                      <p className="text-white/40 text-xs">{student.class}</p>
                    </div>
                    <span className="text-white/30 text-xs">{student.date}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Pending Payments */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-serif text-white">Pending Payments</h2>
              <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 text-xs rounded-full">
                {data?.pendingPayments.length || 0} pending
              </span>
            </div>
            {data?.pendingPayments.length === 0 ? (
              <p className="text-white/40 text-sm text-center py-4">No pending payments</p>
            ) : (
              <div className="space-y-3">
                {data?.pendingPayments.map((payment, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-xl ${
                      payment.overdue ? "bg-red-500/10 border border-red-500/20" : "bg-background-light"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white text-sm font-medium">{payment.name}</span>
                      <span className={`text-sm font-medium ${payment.overdue ? "text-red-400" : "text-white"}`}>
                        ₹{payment.amount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs ${payment.overdue ? "text-red-400" : "text-white/40"}`}>
                        Due: {payment.dueDate}
                      </span>
                      <button className="text-primary-400 text-xs hover:underline">
                        Remind
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Link
              href="/admin/payments"
              className="block text-center text-primary-400 text-sm mt-4 hover:underline"
            >
              View All Payments
            </Link>
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  );
}
