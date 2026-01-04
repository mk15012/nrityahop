"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  BookOpen,
  Users,
  UserCheck,
  Clock,
  ChevronRight,
  Calendar,
  Loader2,
} from "lucide-react";
import InstructorLayout from "./components/InstructorLayout";

interface TodayClass {
  time: string;
  name: string;
  students: number;
  room: string;
  status: string;
}

interface RecentStudent {
  name: string;
  class: string;
  joinedDaysAgo: number;
}

interface DashboardData {
  batches: any[];
  todayClasses: any[];
  totalStudents: number;
}

export default function InstructorDashboard() {
  const [user, setUser] = useState<{ firstName: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [todayClasses, setTodayClasses] = useState<TodayClass[]>([]);
  const [recentStudents, setRecentStudents] = useState<RecentStudent[]>([]);
  const [statsData, setStatsData] = useState({ myClasses: 0, totalStudents: 0, classesToday: 0 });

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }

    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:5000/api/dashboard/instructor", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data: DashboardData = await response.json();
          
          // Format today's classes
          const formattedClasses = (data.todayClasses || []).map((cls: any) => {
            const [hours] = (cls.startTime || "00:00").split(":");
            const hour = parseInt(hours);
            const ampm = hour >= 12 ? "PM" : "AM";
            const hour12 = hour % 12 || 12;
            return {
              time: `${hour12}:${(cls.startTime || "00:00").split(":")[1]} ${ampm}`,
              name: cls.class?.name || "Dance Class",
              students: cls._count?.enrollments || 0,
              room: "Studio A",
              status: "upcoming",
            };
          });
          setTodayClasses(formattedClasses);

          // Set stats
          setStatsData({
            myClasses: data.batches?.length || 0,
            totalStudents: data.totalStudents || 0,
            classesToday: formattedClasses.length,
          });

          // Fetch recent students from enrollments
          const studentsResponse = await fetch("http://localhost:5000/api/instructors/me/students", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (studentsResponse.ok) {
            const studentsData = await studentsResponse.json();
            const recent = (studentsData.students || []).slice(0, 3).map((s: any) => {
              const enrollmentDate = new Date(s.createdAt || Date.now());
              const daysAgo = Math.floor((Date.now() - enrollmentDate.getTime()) / (1000 * 60 * 60 * 24));
              return {
                name: `${s.user?.firstName || ""} ${s.user?.lastName || ""}`.trim() || "Student",
                class: s.class || "Dance",
                joinedDaysAgo: daysAgo,
              };
            });
            setRecentStudents(recent);
          }
        }
      } catch (error) {
        console.error("Error fetching dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const stats = [
    { label: "My Classes", value: String(statsData.myClasses), icon: BookOpen, color: "bg-purple-500/10 text-purple-400" },
    { label: "Total Students", value: String(statsData.totalStudents), icon: Users, color: "bg-blue-500/10 text-blue-400" },
    { label: "Classes Today", value: String(statsData.classesToday), icon: Calendar, color: "bg-green-500/10 text-green-400" },
    { label: "Avg Attendance", value: "92%", icon: UserCheck, color: "bg-amber-500/10 text-amber-400" },
  ];

  if (loading) {
    return (
      <InstructorLayout title="Dashboard" currentPath="/instructor-portal">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
          <span className="ml-3 text-white/60">Loading dashboard...</span>
        </div>
      </InstructorLayout>
    );
  }

  return (
    <InstructorLayout title="Dashboard" currentPath="/instructor-portal">
      <div className="space-y-6">
        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl font-serif text-white mb-1">
            Welcome, <span className="text-purple-400">{user?.firstName || "Instructor"}</span>! 🎭
          </h1>
          <p className="text-white/60">Ready to inspire your students today.</p>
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
          {/* Today's Schedule */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-serif text-white">Today&apos;s Schedule</h2>
              <Link href="/instructor-portal/schedule" className="text-purple-400 text-sm hover:underline flex items-center gap-1">
                View All <ChevronRight size={14} />
              </Link>
            </div>
            {todayClasses.length === 0 ? (
              <p className="text-white/40 text-sm text-center py-4">No classes scheduled for today</p>
            ) : (
              <div className="space-y-3">
                {todayClasses.map((cls, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 bg-background-light rounded-xl">
                    <div className="w-16 text-center">
                      <p className="text-purple-400 font-medium text-sm">{cls.time}</p>
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium">{cls.name}</p>
                      <p className="text-white/40 text-sm">{cls.room} • {cls.students} students</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      cls.status === "completed"
                        ? "bg-green-500/10 text-green-400"
                        : cls.status === "ongoing"
                        ? "bg-blue-500/10 text-blue-400"
                        : "bg-white/10 text-white/60"
                    }`}>
                      {cls.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* New Students */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-serif text-white">New Students</h2>
              <Link href="/instructor-portal/students" className="text-purple-400 text-sm hover:underline flex items-center gap-1">
                View All <ChevronRight size={14} />
              </Link>
            </div>
            {recentStudents.length === 0 ? (
              <p className="text-white/40 text-sm text-center py-4">No recent students</p>
            ) : (
              <div className="space-y-3">
                {recentStudents.map((student, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 rounded-xl hover:bg-background-light">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400/50 to-purple-600/50 flex items-center justify-center text-white font-medium">
                      {student.name[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium">{student.name}</p>
                      <p className="text-white/40 text-sm">{student.class}</p>
                    </div>
                    <span className="text-white/30 text-xs">{student.joinedDaysAgo} days ago</span>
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
            <Link href="/instructor-portal/attendance" className="p-4 bg-background-light rounded-xl hover:bg-white/5 transition-all text-center">
              <UserCheck size={24} className="text-purple-400 mx-auto mb-2" />
              <p className="text-white text-sm">Mark Attendance</p>
            </Link>
            <Link href="/instructor-portal/schedule" className="p-4 bg-background-light rounded-xl hover:bg-white/5 transition-all text-center">
              <Calendar size={24} className="text-blue-400 mx-auto mb-2" />
              <p className="text-white text-sm">View Schedule</p>
            </Link>
            <Link href="/instructor-portal/students" className="p-4 bg-background-light rounded-xl hover:bg-white/5 transition-all text-center">
              <Users size={24} className="text-green-400 mx-auto mb-2" />
              <p className="text-white text-sm">My Students</p>
            </Link>
            <Link href="/instructor-portal/classes" className="p-4 bg-background-light rounded-xl hover:bg-white/5 transition-all text-center">
              <BookOpen size={24} className="text-amber-400 mx-auto mb-2" />
              <p className="text-white text-sm">My Classes</p>
            </Link>
          </div>
        </motion.div>
      </div>
    </InstructorLayout>
  );
}
