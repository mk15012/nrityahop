"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Clock, Users, MapPin, Calendar, Loader2 } from "lucide-react";
import InstructorLayout from "../components/InstructorLayout";

interface MyClass {
  id: number;
  name: string;
  schedule: string;
  room: string;
  students: number;
  duration: string;
}

export default function InstructorClassesPage() {
  const [myClasses, setMyClasses] = useState<MyClass[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:5000/api/dashboard/instructor", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          const formattedClasses = (data.batches || []).map((batch: any) => {
            const days = batch.days ? (typeof batch.days === "string" ? JSON.parse(batch.days) : batch.days) : [];
            const daysStr = days.map((d: string) => d.slice(0, 3)).join(", ");
            const [hours] = (batch.startTime || "00:00").split(":");
            const hour = parseInt(hours);
            const ampm = hour >= 12 ? "PM" : "AM";
            const hour12 = hour % 12 || 12;
            return {
              id: batch.id,
              name: batch.class?.name || "Dance Class",
              schedule: `${daysStr} • ${hour12}:${(batch.startTime || "00:00").split(":")[1]} ${ampm}`,
              room: "Studio A",
              students: batch._count?.enrollments || 0,
              duration: `${batch.class?.duration || 60} min`,
            };
          });
          setMyClasses(formattedClasses);
        }
      } catch (error) {
        console.error("Error fetching classes:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchClasses();
  }, []);

  if (loading) {
    return (
      <InstructorLayout title="My Classes" currentPath="/instructor-portal/classes">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
          <span className="ml-3 text-white/60">Loading classes...</span>
        </div>
      </InstructorLayout>
    );
  }

  return (
    <InstructorLayout title="My Classes" currentPath="/instructor-portal/classes">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-serif text-white">My Classes</h1>
          <p className="text-white/60">Classes you are teaching</p>
        </div>

        {myClasses.length === 0 ? (
          <div className="text-center py-12 text-white/40">
            <p>No classes assigned yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myClasses.map((cls, index) => (
              <motion.div
                key={cls.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card p-6 hover:border-purple-500/30 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-lg font-medium text-white">{cls.name}</h3>
                  <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full">
                    Active
                  </span>
                </div>

                <div className="space-y-2 text-sm text-white/60">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} />
                    <span>{cls.schedule}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={14} />
                    <span>{cls.room}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={14} />
                    <span>{cls.students} students enrolled</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={14} />
                    <span>{cls.duration}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/5 flex justify-end">
                  <button className="text-purple-400 text-sm hover:underline">
                    View Students
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </InstructorLayout>
  );
}
