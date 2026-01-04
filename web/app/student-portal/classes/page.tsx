"use client";

import { motion } from "framer-motion";
import { Clock, MapPin, Calendar, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import StudentLayout from "../components/StudentLayout";

interface EnrolledClass {
  id: number;
  name: string;
  className: string;
  instructor: string;
  days: string[];
  startTime: string;
  endTime: string;
  level: string;
  duration: number;
  monthlyFee?: number;
  room?: string;
  startDate?: string;
}

export default function MyClassesPage() {
  const [enrolledClasses, setEnrolledClasses] = useState<EnrolledClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Please login to view your classes");
          setLoading(false);
          return;
        }

        const response = await fetch("http://localhost:5000/api/students/me/schedule", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch classes");
        }

        const data = await response.json();
        setEnrolledClasses(data.schedule || []);
      } catch (err: any) {
        console.error("Fetch classes error:", err);
        setEnrolledClasses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchClasses();
  }, []);

  const formatDays = (days: string[]) => {
    const dayMap: { [key: string]: string } = {
      MONDAY: "Mon",
      TUESDAY: "Tue",
      WEDNESDAY: "Wed",
      THURSDAY: "Thu",
      FRIDAY: "Fri",
      SATURDAY: "Sat",
      SUNDAY: "Sun",
    };
    return days.map(d => dayMap[d] || d).join(", ");
  };
  return (
    <StudentLayout title="My Classes" currentPath="/student-portal/classes">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-serif text-white">My Classes</h1>
          <p className="text-white/60">Your enrolled dance classes</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
            <span className="ml-3 text-white/60">Loading your classes...</span>
          </div>
        ) : enrolledClasses.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-12 text-center"
          >
            <Calendar className="w-16 h-16 text-primary-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-white mb-2">No Classes Yet</h3>
            <p className="text-white/60 mb-6">
              You haven't enrolled in any classes yet. Explore our dance styles and find the perfect class for you!
            </p>
            <a 
              href="/student-portal/explore" 
              className="inline-block px-6 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all"
            >
              Explore Classes
            </a>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {enrolledClasses.map((cls, index) => (
              <motion.div
                key={cls.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-medium text-white mb-1">{cls.name}</h3>
                    <p className="text-blue-400 text-sm">Instructor: {cls.instructor}</p>
                  </div>
                  <span className="px-3 py-1 bg-green-500/10 text-green-400 text-xs rounded-full">
                    {cls.level}
                  </span>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2 text-white/60 text-sm">
                    <Clock size={16} />
                    <span>{formatDays(cls.days)} • {cls.startTime} - {cls.endTime}</span>
                  </div>
                  <div className="flex items-center gap-2 text-white/60 text-sm">
                    <MapPin size={16} />
                    <span>Studio A</span>
                  </div>
                  <div className="flex items-center gap-2 text-white/60 text-sm">
                    <Calendar size={16} />
                    <span>Duration: {cls.duration} minutes</span>
                  </div>
                </div>

                {cls.monthlyFee && (
                  <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-white/40 text-sm">Monthly Fee</span>
                    <span className="text-white font-medium">₹{cls.monthlyFee}</span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {/* Explore More Classes */}
        {enrolledClasses.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6 text-center"
          >
            <h3 className="text-lg font-medium text-white mb-2">Want to learn more?</h3>
            <p className="text-white/60 mb-4">Explore other dance styles and enroll in new classes</p>
            <a href="/student-portal/explore" className="inline-block px-6 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all">
              Explore Classes
            </a>
          </motion.div>
        )}
      </div>
    </StudentLayout>
  );
}

