"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Calendar,
  Clock,
  CreditCard,
  BookOpen,
  Bell,
  User,
  LogOut,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Play,
  ChevronRight,
} from "lucide-react";

// Mock student data
const studentData = {
  name: "Priya Sharma",
  email: "priya@example.com",
  enrolledClasses: ["Kathak", "Bollywood"],
  attendanceRate: 85,
  nextClass: {
    name: "Kathak",
    time: "Today, 5:00 PM",
    instructor: "Varsha",
  },
  pendingPayment: 2000,
  paymentDue: "Jan 10, 2026",
};

// Quick stats
const stats = [
  {
    label: "Attendance Rate",
    value: "85%",
    icon: CheckCircle2,
    color: "text-green-400",
    bgColor: "bg-green-400/10",
  },
  {
    label: "Classes This Month",
    value: "12",
    icon: Calendar,
    color: "text-blue-400",
    bgColor: "bg-blue-400/10",
  },
  {
    label: "Hours Practiced",
    value: "18",
    icon: Clock,
    color: "text-purple-400",
    bgColor: "bg-purple-400/10",
  },
  {
    label: "Pending Payment",
    value: "₹2,000",
    icon: CreditCard,
    color: "text-amber-400",
    bgColor: "bg-amber-400/10",
  },
];

// Recent attendance
const recentAttendance = [
  { date: "Jan 3", class: "Kathak", status: "present" },
  { date: "Jan 1", class: "Kathak", status: "present" },
  { date: "Dec 30", class: "Bollywood", status: "absent" },
  { date: "Dec 28", class: "Kathak", status: "present" },
  { date: "Dec 25", class: "Bollywood", status: "present" },
];

// Upcoming classes
const upcomingClasses = [
  { day: "Today", time: "5:00 PM", class: "Kathak", instructor: "Varsha" },
  { day: "Tomorrow", time: "6:00 PM", class: "Bollywood", instructor: "Rupesh" },
  { day: "Fri", time: "5:00 PM", class: "Kathak", instructor: "Varsha" },
];

// Practice videos
const practiceVideos = [
  { title: "Kathak Footwork - Week 5", duration: "12:30", thumbnail: "🎭" },
  { title: "Bollywood Routine - Party Song", duration: "8:45", thumbnail: "💃" },
  { title: "Hand Gestures Practice", duration: "15:00", thumbnail: "🙌" },
];

export default function StudentPortal() {
  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <header className="bg-background-card border-b border-white/5 sticky top-0 z-50">
        <div className="container-custom">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary-400 flex items-center justify-center">
                <span className="text-background font-bold text-lg">न</span>
              </div>
              <span className="text-lg font-serif hidden sm:block">
                <span className="text-white">Nritya</span>{" "}
                <span className="text-primary-400">Hop</span>
              </span>
            </Link>

            {/* Right Actions */}
            <div className="flex items-center gap-4">
              <button className="relative p-2 hover:bg-white/5 rounded-lg transition-colors">
                <Bell size={20} className="text-white/60" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-primary-400 rounded-full" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                  <span className="text-sm font-medium text-background">P</span>
                </div>
                <span className="text-white text-sm hidden sm:block">{studentData.name}</span>
              </div>
              <button className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                <LogOut size={18} className="text-white/60" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container-custom py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-serif text-white mb-2">
            Welcome back, <span className="text-primary-400">{studentData.name.split(" ")[0]}</span>! 👋
          </h1>
          <p className="text-white/60">
            Your next class is <span className="text-white">{studentData.nextClass.name}</span> at{" "}
            <span className="text-primary-400">{studentData.nextClass.time}</span>
          </p>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card p-5"
            >
              <div className={`w-10 h-10 rounded-xl ${stat.bgColor} flex items-center justify-center mb-3`}>
                <stat.icon size={20} className={stat.color} />
              </div>
              <p className="text-2xl font-serif text-white mb-1">{stat.value}</p>
              <p className="text-white/50 text-sm">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upcoming Classes */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-serif text-white">Upcoming Classes</h2>
                <Link href="/student-portal/schedule" className="text-primary-400 text-sm hover:underline">
                  View All
                </Link>
              </div>
              <div className="space-y-4">
                {upcomingClasses.map((cls, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-4 rounded-xl ${
                      index === 0 ? "bg-primary-400/10 border border-primary-400/30" : "bg-background-light"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className={`text-sm font-medium ${index === 0 ? "text-primary-400" : "text-white/60"}`}>
                          {cls.day}
                        </p>
                        <p className="text-white text-lg font-serif">{cls.time}</p>
                      </div>
                      <div className="w-px h-10 bg-white/10" />
                      <div>
                        <p className="text-white font-medium">{cls.class}</p>
                        <p className="text-white/50 text-sm">with {cls.instructor}</p>
                      </div>
                    </div>
                    {index === 0 && (
                      <span className="px-3 py-1 bg-primary-400 text-background text-xs font-medium rounded-full">
                        Next Up
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Practice Videos */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-serif text-white">Practice Videos</h2>
                <Link href="/student-portal/videos" className="text-primary-400 text-sm hover:underline">
                  View Library
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {practiceVideos.map((video, index) => (
                  <div
                    key={index}
                    className="group cursor-pointer"
                  >
                    <div className="relative aspect-video rounded-xl bg-background-light flex items-center justify-center mb-3 overflow-hidden">
                      <span className="text-4xl">{video.thumbnail}</span>
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-primary-400 flex items-center justify-center">
                          <Play size={20} className="text-background ml-1" fill="currentColor" />
                        </div>
                      </div>
                    </div>
                    <p className="text-white text-sm font-medium line-clamp-1">{video.title}</p>
                    <p className="text-white/50 text-xs">{video.duration}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Recent Attendance */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-serif text-white">Recent Attendance</h2>
                <div className="flex items-center gap-1 text-green-400 text-sm">
                  <TrendingUp size={14} />
                  {studentData.attendanceRate}%
                </div>
              </div>
              <div className="space-y-3">
                {recentAttendance.map((record, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-background-light"
                  >
                    <div>
                      <p className="text-white text-sm">{record.class}</p>
                      <p className="text-white/50 text-xs">{record.date}</p>
                    </div>
                    {record.status === "present" ? (
                      <CheckCircle2 size={18} className="text-green-400" />
                    ) : (
                      <XCircle size={18} className="text-red-400" />
                    )}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Payment Alert */}
            {studentData.pendingPayment > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="card p-6 border-amber-400/30 bg-gradient-to-br from-amber-400/10 to-transparent"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-400/20 flex items-center justify-center flex-shrink-0">
                    <CreditCard size={20} className="text-amber-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-medium mb-1">Payment Due</h3>
                    <p className="text-white/60 text-sm mb-3">
                      ₹{studentData.pendingPayment} due by {studentData.paymentDue}
                    </p>
                    <button className="w-full py-2.5 bg-amber-400 text-background text-sm font-semibold rounded-lg hover:bg-amber-300 transition-colors">
                      Pay Now
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Quick Links */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="card p-6"
            >
              <h2 className="text-xl font-serif text-white mb-4">Quick Links</h2>
              <div className="space-y-2">
                {[
                  { icon: Calendar, label: "My Schedule", href: "/student-portal/schedule" },
                  { icon: BookOpen, label: "Class Materials", href: "/student-portal/materials" },
                  { icon: CreditCard, label: "Payment History", href: "/student-portal/payments" },
                  { icon: User, label: "My Profile", href: "/student-portal/profile" },
                ].map((link, index) => (
                  <Link
                    key={index}
                    href={link.href}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-background-light transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <link.icon size={18} className="text-white/50" />
                      <span className="text-white/70 group-hover:text-white transition-colors">
                        {link.label}
                      </span>
                    </div>
                    <ChevronRight size={16} className="text-white/30 group-hover:text-white/50" />
                  </Link>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}

