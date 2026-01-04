"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Clock, Users, Loader2, MapPin, Edit, Trash2 } from "lucide-react";
import AdminLayout from "../components/AdminLayout";

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

interface ScheduleItem {
  id: number;
  time: string;
  endTime: string;
  class: string;
  instructor: string;
  students: number;
  room: string;
  level: string;
}

interface ScheduleData {
  [key: string]: ScheduleItem[];
}

export default function SchedulePage() {
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [scheduleData, setScheduleData] = useState<ScheduleData>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:5000/api/batches", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          // Transform batches into schedule format
          const schedule: ScheduleData = {
            Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [], Saturday: [], Sunday: []
          };
          
          (data.batches || []).forEach((batch: any) => {
            const days = batch.days ? (typeof batch.days === "string" ? JSON.parse(batch.days) : batch.days) : [];
            const startTime = batch.startTime || "00:00";
            const endTime = batch.endTime || "01:00";

            days.forEach((day: string) => {
              const dayKey = day.charAt(0).toUpperCase() + day.slice(1).toLowerCase();
              if (schedule[dayKey]) {
                schedule[dayKey].push({
                  id: batch.id,
                  time: startTime,
                  endTime: endTime,
                  class: batch.class?.danceStyle?.name || batch.class?.name || "Dance",
                  instructor: batch.instructor?.user ? 
                    `${batch.instructor.user.firstName} ${batch.instructor.user.lastName}` : "TBD",
                  students: batch._count?.enrollments || 0,
                  room: batch.room || "Studio A",
                  level: batch.level || "All Levels",
                });
              }
            });
          });

          // Sort each day's schedule by time
          Object.keys(schedule).forEach(day => {
            schedule[day].sort((a, b) => a.time.localeCompare(b.time));
          });

          setScheduleData(schedule);
        }
      } catch (error) {
        console.error("Error fetching schedule:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  const todaySchedule = scheduleData[selectedDay] || [];

  // Get count for each day
  const getDayCount = (day: string) => scheduleData[day]?.length || 0;

  return (
    <AdminLayout title="Schedule" currentPath="/admin/schedule">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">Weekly Schedule</h1>
            <p className="text-white/60">View and manage class schedules</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all">
            <Plus size={18} />
            Add Schedule
          </button>
        </div>

        {/* Day Tabs */}
        <div className="flex overflow-x-auto gap-2 pb-2">
          {weekDays.map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                selectedDay === day
                  ? "bg-primary-400 text-background"
                  : "bg-background-card text-white/60 hover:text-white"
              }`}
            >
              {day}
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                selectedDay === day
                  ? "bg-background/20"
                  : "bg-white/10"
              }`}>
                {getDayCount(day)}
              </span>
            </button>
          ))}
        </div>

        {/* Schedule Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-background-light">
                <tr className="text-white/60 text-sm text-left">
                  <th className="px-6 py-4 font-medium">Time</th>
                  <th className="px-6 py-4 font-medium">Class</th>
                  <th className="px-6 py-4 font-medium">Instructor</th>
                  <th className="px-6 py-4 font-medium">Room</th>
                  <th className="px-6 py-4 font-medium">Students</th>
                  <th className="px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="flex items-center justify-center gap-3">
                        <Loader2 className="w-5 h-5 text-primary-400 animate-spin" />
                        <span className="text-white/40">Loading schedule...</span>
                      </div>
                    </td>
                  </tr>
                ) : todaySchedule.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-white/40">
                      No classes scheduled for {selectedDay}
                    </td>
                  </tr>
                ) : (
                  todaySchedule.map((item) => (
                    <tr key={item.id} className="hover:bg-white/[0.02]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Clock size={14} className="text-primary-400" />
                          <div>
                            <span className="text-white font-medium">{item.time}</span>
                            <span className="text-white/40 mx-1">-</span>
                            <span className="text-white/60">{item.endTime}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-white font-medium">{item.class}</p>
                          <p className="text-white/40 text-sm">{item.level}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-white/80">
                        {item.instructor}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-white/60">
                          <MapPin size={14} />
                          <span>{item.room}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-white/60">
                          <Users size={14} />
                          <span>{item.students}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <button className="p-2 hover:bg-white/5 rounded-lg text-white/40 hover:text-white">
                            <Edit size={16} />
                          </button>
                          <button className="p-2 hover:bg-red-500/10 rounded-lg text-white/40 hover:text-red-400">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="px-6 py-4 border-t border-white/5">
            <p className="text-white/40 text-sm">
              {todaySchedule.length} {todaySchedule.length === 1 ? "class" : "classes"} scheduled for {selectedDay}
            </p>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
