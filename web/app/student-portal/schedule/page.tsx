"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Clock, MapPin, User, Loader2, Calendar } from "lucide-react";
import StudentLayout from "../components/StudentLayout";

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const dayNamesAPI = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];

interface ClassSchedule {
  id: number;
  name: string;
  className: string;
  instructor: string;
  startTime: string;
  endTime: string;
  level: string;
  duration: number;
  days: string[];
}

export default function SchedulePage() {
  const [selectedDay, setSelectedDay] = useState(
    weekDays[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]
  );
  const [loading, setLoading] = useState(true);
  const [allClasses, setAllClasses] = useState<ClassSchedule[]>([]);
  const [dayClasses, setDayClasses] = useState<ClassSchedule[]>([]);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }

        const response = await fetch("http://localhost:5000/api/students/me/schedule", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setAllClasses(data.schedule || []);
        }
      } catch (error) {
        console.error("Failed to fetch schedule:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, []);

  // Filter classes by selected day
  useEffect(() => {
    const dayIndex = weekDays.indexOf(selectedDay);
    const dayName = dayNamesAPI[dayIndex];
    
    const filtered = allClasses.filter((cls) => 
      cls.days && cls.days.includes(dayName)
    );
    
    setDayClasses(filtered);
  }, [selectedDay, allClasses]);

  return (
    <StudentLayout title="My Schedule" currentPath="/student-portal/schedule">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-serif text-white">My Schedule</h1>
          <p className="text-white/60">Your weekly class schedule</p>
        </div>

        {/* Day Tabs */}
        <div className="flex overflow-x-auto gap-2 pb-2">
          {weekDays.map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                selectedDay === day
                  ? "bg-blue-500 text-white"
                  : "bg-background-card text-white/60 hover:text-white"
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        {/* Classes */}
        <motion.div
          key={selectedDay}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {loading ? (
            <div className="card p-12 text-center">
              <Loader2 className="w-8 h-8 text-primary-400 animate-spin mx-auto" />
              <p className="text-white/60 mt-3">Loading schedule...</p>
            </div>
          ) : dayClasses.length === 0 ? (
            <div className="card p-12 text-center">
              <Calendar className="w-16 h-16 text-white/20 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">
                {selectedDay === "Sunday" ? "It's a Rest Day!" : "No Classes"}
              </h3>
              <p className="text-white/60">
                {selectedDay === "Sunday" 
                  ? "Enjoy your day off! No classes are scheduled on Sundays."
                  : allClasses.length === 0 
                    ? "You haven't enrolled in any classes yet."
                    : `No classes scheduled for ${selectedDay}.`}
              </p>
              {allClasses.length === 0 && (
                <a 
                  href="/student-portal/explore" 
                  className="inline-block mt-4 px-6 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all"
                >
                  Explore Classes
                </a>
              )}
            </div>
          ) : (
            dayClasses.map((cls, index) => (
              <motion.div
                key={cls.id || index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card p-5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-white">{cls.name}</h3>
                    <p className="text-blue-400 text-sm">{cls.className}</p>
                  </div>
                  <span className="px-3 py-1 bg-green-500/10 text-green-400 text-xs rounded-full">
                    {cls.level}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-white/60">
                  <div className="flex items-center gap-2">
                    <Clock size={16} />
                    <span>{cls.startTime} - {cls.endTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={16} />
                    <span>Studio A</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User size={16} />
                    <span>{cls.instructor}</span>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </motion.div>
      </div>
    </StudentLayout>
  );
}
