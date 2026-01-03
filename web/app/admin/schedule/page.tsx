"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus, Clock, Users } from "lucide-react";
import AdminLayout from "../components/AdminLayout";

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const scheduleData = {
  Monday: [
    { time: "7:00 AM", class: "Zumba Fitness", instructor: "Varsha", students: 18 },
    { time: "10:00 AM", class: "Kathak Beginners", instructor: "Rupesh", students: 12 },
    { time: "6:00 PM", class: "Kathak Evening", instructor: "Varsha", students: 10 },
    { time: "8:00 PM", class: "Semi-Classical", instructor: "Varsha", students: 8 },
  ],
  Tuesday: [
    { time: "7:00 AM", class: "Zumba Fitness", instructor: "Varsha", students: 20 },
    { time: "6:00 PM", class: "Bharatanatyam", instructor: "Varsha", students: 10 },
    { time: "7:00 PM", class: "Bollywood", instructor: "Rupesh", students: 15 },
  ],
  Wednesday: [
    { time: "7:00 AM", class: "Zumba Fitness", instructor: "Varsha", students: 18 },
    { time: "10:00 AM", class: "Kathak Beginners", instructor: "Rupesh", students: 12 },
    { time: "6:00 PM", class: "Kathak Evening", instructor: "Varsha", students: 10 },
    { time: "8:00 PM", class: "Hip-Hop", instructor: "Rupesh", students: 14 },
  ],
  Thursday: [
    { time: "7:00 AM", class: "Zumba Fitness", instructor: "Varsha", students: 18 },
    { time: "6:00 PM", class: "Bharatanatyam", instructor: "Varsha", students: 10 },
    { time: "8:00 PM", class: "Freestyle", instructor: "Rupesh", students: 12 },
  ],
  Friday: [
    { time: "7:00 AM", class: "Zumba Fitness", instructor: "Varsha", students: 15 },
    { time: "10:00 AM", class: "Kathak Beginners", instructor: "Rupesh", students: 12 },
    { time: "6:00 PM", class: "Semi-Classical", instructor: "Varsha", students: 8 },
    { time: "7:00 PM", class: "Bollywood", instructor: "Rupesh", students: 18 },
  ],
  Saturday: [
    { time: "9:00 AM", class: "Bharatanatyam", instructor: "Varsha", students: 10 },
    { time: "10:00 AM", class: "Kathak Beginners", instructor: "Rupesh", students: 12 },
    { time: "11:00 AM", class: "Kids Dance (4-7)", instructor: "Varsha", students: 10 },
    { time: "5:00 PM", class: "Hip-Hop", instructor: "Rupesh", students: 14 },
  ],
  Sunday: [
    { time: "10:00 AM", class: "Kids Dance (8-12)", instructor: "Varsha", students: 12 },
    { time: "5:00 PM", class: "Freestyle", instructor: "Rupesh", students: 10 },
  ],
};

export default function SchedulePage() {
  const [selectedDay, setSelectedDay] = useState("Monday");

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
              className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                selectedDay === day
                  ? "bg-primary-400 text-background"
                  : "bg-background-card text-white/60 hover:text-white"
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        {/* Schedule Grid */}
        <motion.div
          key={selectedDay}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          {(scheduleData[selectedDay as keyof typeof scheduleData] || []).map((slot, index) => (
            <div
              key={index}
              className="card p-4 flex items-center gap-4 hover:border-primary-400/30 transition-all"
            >
              <div className="w-20 text-center">
                <p className="text-primary-400 font-medium">{slot.time}</p>
              </div>
              <div className="flex-1">
                <h3 className="text-white font-medium">{slot.class}</h3>
                <p className="text-white/40 text-sm">Instructor: {slot.instructor}</p>
              </div>
              <div className="flex items-center gap-2 text-white/60">
                <Users size={16} />
                <span>{slot.students} students</span>
              </div>
            </div>
          ))}
          
          {(scheduleData[selectedDay as keyof typeof scheduleData] || []).length === 0 && (
            <div className="card p-12 text-center">
              <p className="text-white/40">No classes scheduled for {selectedDay}</p>
            </div>
          )}
        </motion.div>
      </div>
    </AdminLayout>
  );
}

