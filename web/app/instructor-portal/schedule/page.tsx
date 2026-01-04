"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Clock, MapPin, Users, Loader2 } from "lucide-react";
import InstructorLayout from "../components/InstructorLayout";

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

interface ScheduleItem {
  time: string;
  class: string;
  room: string;
  students: number;
}

type ScheduleData = Record<string, ScheduleItem[]>;

export default function InstructorSchedulePage() {
  const [selectedDay, setSelectedDay] = useState(
    weekDays[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]
  );
  const [schedule, setSchedule] = useState<ScheduleData>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:5000/api/dashboard/instructor", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          const scheduleMap: ScheduleData = {
            Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [], Saturday: [], Sunday: []
          };

          (data.batches || []).forEach((batch: any) => {
            const days = batch.days ? (typeof batch.days === "string" ? JSON.parse(batch.days) : batch.days) : [];
            const [hours] = (batch.startTime || "00:00").split(":");
            const hour = parseInt(hours);
            const ampm = hour >= 12 ? "PM" : "AM";
            const hour12 = hour % 12 || 12;
            const timeStr = `${hour12}:${(batch.startTime || "00:00").split(":")[1]} ${ampm}`;

            days.forEach((day: string) => {
              const dayKey = day.charAt(0).toUpperCase() + day.slice(1).toLowerCase();
              if (scheduleMap[dayKey]) {
                scheduleMap[dayKey].push({
                  time: timeStr,
                  class: batch.class?.name || "Dance Class",
                  room: "Studio A",
                  students: batch._count?.enrollments || 0,
                });
              }
            });
          });

          // Sort by time
          Object.keys(scheduleMap).forEach(day => {
            scheduleMap[day].sort((a, b) => a.time.localeCompare(b.time));
          });

          setSchedule(scheduleMap);
        }
      } catch (error) {
        console.error("Error fetching schedule:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  const totalClassesToday = schedule[selectedDay]?.length || 0;
  const totalStudentsToday = schedule[selectedDay]?.reduce((sum, c) => sum + c.students, 0) || 0;

  if (loading) {
    return (
      <InstructorLayout title="My Schedule" currentPath="/instructor-portal/schedule">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
          <span className="ml-3 text-white/60">Loading schedule...</span>
        </div>
      </InstructorLayout>
    );
  }

  return (
    <InstructorLayout title="My Schedule" currentPath="/instructor-portal/schedule">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">My Schedule</h1>
            <p className="text-white/60">Your weekly teaching schedule</p>
          </div>
          <div className="flex gap-4 text-sm">
            <div className="px-4 py-2 bg-background-card rounded-xl">
              <span className="text-white/60">Classes: </span>
              <span className="text-purple-400 font-medium">{totalClassesToday}</span>
            </div>
            <div className="px-4 py-2 bg-background-card rounded-xl">
              <span className="text-white/60">Students: </span>
              <span className="text-purple-400 font-medium">{totalStudentsToday}</span>
            </div>
          </div>
        </div>

        {/* Day Tabs */}
        <div className="flex overflow-x-auto gap-2 pb-2">
          {weekDays.map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                selectedDay === day
                  ? "bg-purple-500 text-white"
                  : "bg-background-card text-white/60 hover:text-white"
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        {/* Schedule List */}
        <div className="space-y-4">
          {(schedule[selectedDay] || []).length === 0 ? (
            <div className="text-center py-12 text-white/40">
              <p>No classes scheduled for {selectedDay}</p>
            </div>
          ) : (
            (schedule[selectedDay] || []).map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="card p-4 flex items-center gap-4"
              >
                <div className="w-20 text-center">
                  <div className="text-purple-400 font-medium">{item.time}</div>
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-medium">{item.class}</h3>
                  <div className="flex items-center gap-4 text-white/40 text-sm mt-1">
                    <span className="flex items-center gap-1">
                      <MapPin size={12} />
                      {item.room}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users size={12} />
                      {item.students} students
                    </span>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </InstructorLayout>
  );
}
