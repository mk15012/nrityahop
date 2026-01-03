"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Users,
  Calendar,
  CreditCard,
  TrendingUp,
  Bell,
  Search,
  Menu,
  X,
  Home,
  BookOpen,
  UserCheck,
  Building2,
  DollarSign,
  BarChart3,
  Settings,
  LogOut,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  MoreVertical,
} from "lucide-react";

// Sidebar navigation
const sidebarItems = [
  { icon: Home, label: "Dashboard", href: "/admin", active: true },
  { icon: Users, label: "Students", href: "/admin/students" },
  { icon: BookOpen, label: "Classes", href: "/admin/classes" },
  { icon: UserCheck, label: "Attendance", href: "/admin/attendance" },
  { icon: Users, label: "Instructors", href: "/admin/instructors" },
  { icon: Building2, label: "Studios", href: "/admin/studios" },
  { icon: DollarSign, label: "Payments", href: "/admin/payments" },
  { icon: Calendar, label: "Schedule", href: "/admin/schedule" },
  { icon: BarChart3, label: "Reports", href: "/admin/reports" },
  { icon: Settings, label: "Settings", href: "/admin/settings" },
];

// Stats data
const stats = [
  {
    label: "Total Students",
    value: "523",
    change: "+12%",
    trend: "up",
    icon: Users,
    color: "bg-blue-500/10 text-blue-400",
  },
  {
    label: "Classes Today",
    value: "8",
    change: "2 ongoing",
    trend: "neutral",
    icon: BookOpen,
    color: "bg-purple-500/10 text-purple-400",
  },
  {
    label: "Revenue (Jan)",
    value: "₹1.2L",
    change: "+8%",
    trend: "up",
    icon: CreditCard,
    color: "bg-green-500/10 text-green-400",
  },
  {
    label: "Attendance Today",
    value: "45",
    change: "89%",
    trend: "up",
    icon: UserCheck,
    color: "bg-amber-500/10 text-amber-400",
  },
];

// Today's classes
const todayClasses = [
  { time: "9:00 AM", name: "Kids Dance", instructor: "Varsha", students: 12, status: "completed" },
  { time: "10:00 AM", name: "Zumba Fitness", instructor: "Varsha", students: 18, status: "ongoing" },
  { time: "4:00 PM", name: "Kids Batch", instructor: "Rupesh", students: 15, status: "upcoming" },
  { time: "5:00 PM", name: "Kathak Beginners", instructor: "Varsha", students: 10, status: "upcoming" },
  { time: "6:00 PM", name: "Hip-Hop", instructor: "Rupesh", students: 14, status: "upcoming" },
];

// Recent enrollments
const recentEnrollments = [
  { name: "Ananya Patel", class: "Kathak", date: "Today", avatar: "A" },
  { name: "Rohan Mehta", class: "Hip-Hop", date: "Yesterday", avatar: "R" },
  { name: "Sneha Gupta", class: "Zumba", date: "2 days ago", avatar: "S" },
  { name: "Arjun Singh", class: "Kids Batch", date: "3 days ago", avatar: "A" },
];

// Pending payments
const pendingPayments = [
  { name: "Priya Sharma", amount: 2000, dueDate: "Jan 10", overdue: false },
  { name: "Rahul Verma", amount: 1800, dueDate: "Jan 5", overdue: true },
  { name: "Kavya Nair", amount: 2000, dueDate: "Jan 12", overdue: false },
];

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-background-card border-r border-white/5 transform transition-transform duration-300 lg:translate-x-0 lg:static ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-white/5">
            <Link href="/admin" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-400 flex items-center justify-center">
                <span className="text-background font-bold text-lg">न</span>
              </div>
              <div>
                <span className="text-lg font-serif block">
                  <span className="text-white">Nritya</span>{" "}
                  <span className="text-primary-400">Hop</span>
                </span>
                <span className="text-xs text-white/40">Admin Panel</span>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {sidebarItems.map((item, index) => (
              <Link
                key={index}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  item.active
                    ? "bg-primary-400/10 text-primary-400"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon size={20} />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* User Section */}
          <div className="p-4 border-t border-white/5">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-background-light">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                <span className="text-background font-medium">R</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">Rupesh</p>
                <p className="text-white/40 text-xs">Admin</p>
              </div>
              <button className="p-2 hover:bg-white/5 rounded-lg">
                <LogOut size={16} className="text-white/40" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-background-card border-b border-white/5 sticky top-0 z-30">
          <div className="flex items-center justify-between px-6 h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 hover:bg-white/5 rounded-lg"
              >
                <Menu size={20} className="text-white/60" />
              </button>
              <div className="relative hidden sm:block">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                />
                <input
                  type="text"
                  placeholder="Search students, classes..."
                  className="w-80 pl-10 pr-4 py-2 bg-background-light border border-white/10 rounded-xl text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative p-2 hover:bg-white/5 rounded-lg">
                <Bell size={20} className="text-white/60" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Welcome */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-2xl font-serif text-white mb-1">
              Good Morning, <span className="text-primary-400">Rupesh</span>! ☀️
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
                    {todayClasses.map((cls, index) => (
                      <tr key={index} className="hover:bg-white/[0.02]">
                        <td className="py-3 text-white/70">{cls.time}</td>
                        <td className="py-3 text-white font-medium">{cls.name}</td>
                        <td className="py-3 text-white/70">{cls.instructor}</td>
                        <td className="py-3 text-white/70">{cls.students}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              cls.status === "completed"
                                ? "bg-green-500/10 text-green-400"
                                : cls.status === "ongoing"
                                ? "bg-blue-500/10 text-blue-400"
                                : "bg-white/10 text-white/60"
                            }`}
                          >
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
                <div className="space-y-3">
                  {recentEnrollments.map((student, index) => (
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
                    {pendingPayments.length} pending
                  </span>
                </div>
                <div className="space-y-3">
                  {pendingPayments.map((payment, index) => (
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
                <Link
                  href="/admin/payments"
                  className="block text-center text-primary-400 text-sm mt-4 hover:underline"
                >
                  View All Payments
                </Link>
              </motion.div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

