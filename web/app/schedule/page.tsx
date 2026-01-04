"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Clock, User, ArrowRight } from "lucide-react";

// Schedule data
const weeklySchedule = [
  {
    day: "Monday",
    classes: [
      { time: "10:00 AM", name: "Zumba Fitness", instructor: "Varsha", level: "All Levels" },
      { time: "4:00 PM", name: "Kids Batch", instructor: "Rupesh", level: "Beginner" },
      { time: "6:00 PM", name: "Hip-Hop", instructor: "Rupesh", level: "Intermediate" },
      { time: "8:00 PM", name: "Bollywood", instructor: "Varsha", level: "All Levels" },
    ],
  },
  {
    day: "Tuesday",
    classes: [
      { time: "10:00 AM", name: "Kathak", instructor: "Varsha", level: "Beginner" },
      { time: "4:00 PM", name: "Toddler Batch", instructor: "Varsha", level: "Beginner" },
      { time: "6:00 PM", name: "Semi-Classical", instructor: "Varsha", level: "Intermediate" },
      { time: "8:00 PM", name: "Freestyle", instructor: "Rupesh", level: "All Levels" },
    ],
  },
  {
    day: "Wednesday",
    classes: [
      { time: "10:00 AM", name: "Zumba Fitness", instructor: "Varsha", level: "All Levels" },
      { time: "4:00 PM", name: "Kids Batch", instructor: "Rupesh", level: "Beginner" },
      { time: "6:00 PM", name: "Bharatanatyam", instructor: "Varsha", level: "Intermediate" },
      { time: "8:00 PM", name: "BollyHop", instructor: "Rupesh", level: "All Levels" },
    ],
  },
  {
    day: "Thursday",
    classes: [
      { time: "10:00 AM", name: "Kathak", instructor: "Varsha", level: "Intermediate" },
      { time: "4:00 PM", name: "Gymnastics", instructor: "Rupesh", level: "Beginner" },
      { time: "6:00 PM", name: "Hip-Hop", instructor: "Rupesh", level: "Advanced" },
      { time: "8:00 PM", name: "Bollywood", instructor: "Varsha", level: "All Levels" },
    ],
  },
  {
    day: "Friday",
    classes: [
      { time: "10:00 AM", name: "Zumba Fitness", instructor: "Varsha", level: "All Levels" },
      { time: "4:00 PM", name: "Kids Batch", instructor: "Varsha", level: "Beginner" },
      { time: "6:00 PM", name: "Kathak", instructor: "Varsha", level: "Advanced" },
      { time: "8:00 PM", name: "Freestyle", instructor: "Rupesh", level: "All Levels" },
    ],
  },
  {
    day: "Saturday",
    classes: [
      { time: "9:00 AM", name: "Gymnastics", instructor: "Rupesh", level: "All Levels" },
      { time: "11:00 AM", name: "Kids Special", instructor: "Both", level: "Beginner" },
      { time: "3:00 PM", name: "Bharatanatyam", instructor: "Varsha", level: "All Levels" },
      { time: "5:00 PM", name: "Hip-Hop", instructor: "Rupesh", level: "All Levels" },
    ],
  },
  {
    day: "Sunday",
    classes: [
      { time: "10:00 AM", name: "Weekend Special", instructor: "Both", level: "All Levels" },
      { time: "12:00 PM", name: "Open Practice", instructor: "-", level: "All Levels" },
      { time: "4:00 PM", name: "Sangeet Rehearsal", instructor: "By Appointment", level: "-" },
    ],
  },
];

// Level badge colors
const getLevelColor = (level: string) => {
  switch (level) {
    case "Beginner":
      return "bg-green-500/20 text-green-400";
    case "Intermediate":
      return "bg-amber-500/20 text-amber-400";
    case "Advanced":
      return "bg-red-500/20 text-red-400";
    case "All Levels":
      return "bg-primary-400/20 text-primary-400";
    default:
      return "bg-white/10 text-white/60";
  }
};

export default function SchedulePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-background-light to-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="section-label">Class Timings</span>
            <h1 className="text-5xl md:text-6xl font-serif mb-6">
              Weekly <span className="text-primary-400 italic">Schedule</span>
            </h1>
            <p className="text-white/60 text-lg">
              Find the perfect time for your dance journey. Multiple batches
              available to fit your schedule.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Weekly Schedule Grid */}
      <section className="pb-12 bg-background">
        <div className="container-custom">
          {/* First Row - Mon to Thu */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {weeklySchedule.slice(0, 4).map((day, dayIndex) => (
              <motion.div
                key={day.day}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: dayIndex * 0.1 }}
                className="card overflow-hidden"
              >
                {/* Day Header */}
                <div className="bg-primary-400 px-5 py-4">
                  <h3 className="text-lg font-serif text-background font-medium">
                    {day.day}
                  </h3>
                </div>

                {/* Classes */}
                <div className="p-4 space-y-4">
                  {day.classes.map((classItem, classIndex) => (
                    <div
                      key={classIndex}
                      className="p-4 rounded-xl bg-background-light/50 hover:bg-background-light transition-colors"
                    >
                      {/* Time */}
                      <div className="flex items-center gap-2 text-primary-400 text-sm mb-2">
                        <Clock size={14} />
                        <span>{classItem.time}</span>
                      </div>

                      {/* Class Name */}
                      <h4 className="text-white font-medium mb-2">
                        {classItem.name}
                      </h4>

                      {/* Instructor & Level */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-white/50 text-sm">
                          <User size={12} />
                          <span>{classItem.instructor}</span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs ${getLevelColor(
                            classItem.level
                          )}`}
                        >
                          {classItem.level}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Second Row - Fri to Sun */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {weeklySchedule.slice(4).map((day, dayIndex) => (
              <motion.div
                key={day.day}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: (dayIndex + 4) * 0.1 }}
                className="card overflow-hidden"
              >
                {/* Day Header */}
                <div className="bg-primary-400 px-5 py-4">
                  <h3 className="text-lg font-serif text-background font-medium">
                    {day.day}
                  </h3>
                </div>

                {/* Classes */}
                <div className="p-4 space-y-4">
                  {day.classes.map((classItem, classIndex) => (
                    <div
                      key={classIndex}
                      className="p-4 rounded-xl bg-background-light/50 hover:bg-background-light transition-colors"
                    >
                      {/* Time */}
                      <div className="flex items-center gap-2 text-primary-400 text-sm mb-2">
                        <Clock size={14} />
                        <span>{classItem.time}</span>
                      </div>

                      {/* Class Name */}
                      <h4 className="text-white font-medium mb-2">
                        {classItem.name}
                      </h4>

                      {/* Instructor & Level */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-white/50 text-sm">
                          <User size={12} />
                          <span>{classItem.instructor}</span>
                        </div>
                        {classItem.level !== "-" && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs ${getLevelColor(
                              classItem.level
                            )}`}
                          >
                            {classItem.level}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Note Section */}
      <section className="pb-16 bg-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="card p-6 bg-background-light/50">
              <p className="text-white/60">
                <span className="text-white font-medium">Note:</span> Schedule
                may vary during holidays and special events. Please contact us
                for the most up-to-date timings and to reserve your spot.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Legend Section */}
      <section className="py-12 bg-background-light">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-8"
          >
            <h2 className="text-2xl font-serif text-white mb-4">
              Level <span className="text-primary-400 italic">Guide</span>
            </h2>
          </motion.div>

          <div className="flex flex-wrap justify-center gap-4">
            {[
              { level: "Beginner", description: "No prior experience needed" },
              { level: "Intermediate", description: "Some dance background" },
              { level: "Advanced", description: "Experienced dancers" },
              { level: "All Levels", description: "Open to everyone" },
            ].map((item, index) => (
              <motion.div
                key={item.level}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="flex items-center gap-3 px-4 py-2 bg-background-card rounded-lg"
              >
                <span
                  className={`px-3 py-1 rounded-full text-xs ${getLevelColor(
                    item.level
                  )}`}
                >
                  {item.level}
                </span>
                <span className="text-white/60 text-sm">{item.description}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Instructors Preview */}
      <section className="py-16 bg-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <span className="section-label">Our Team</span>
            <h2 className="text-4xl md:text-5xl font-serif mb-4">
              Meet the <span className="text-primary-400 italic">Instructors</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {[
              {
                name: "Varsha",
                specialties: ["Kathak", "Bharatanatyam", "Semi-Classical", "Zumba"],
                description: "Classical dance specialist with 8+ years of experience",
              },
              {
                name: "Rupesh",
                specialties: ["Hip-Hop", "Freestyle", "Gymnastics", "Kids Classes"],
                description: "Urban dance expert and youth mentor",
              },
            ].map((instructor, index) => (
              <motion.div
                key={instructor.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="feature-card"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center mb-4">
                  <span className="text-2xl font-serif text-background">
                    {instructor.name[0]}
                  </span>
                </div>
                <h3 className="text-xl font-serif text-white mb-2">
                  {instructor.name}
                </h3>
                <p className="text-white/60 text-sm mb-4">
                  {instructor.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {instructor.specialties.map((specialty) => (
                    <span
                      key={specialty}
                      className="px-3 py-1 bg-white/5 rounded-full text-xs text-white/70"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-b from-background-light to-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-4xl md:text-5xl font-serif mb-6">
              Ready to Join a{" "}
              <span className="text-primary-400 italic">Class?</span>
            </h2>
            <p className="text-white/60 text-lg mb-10">
              Book your spot now or contact us for more information about our
              batches and timings.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/contact" className="btn-primary">
                Book a Class
                <ArrowRight size={18} />
              </Link>
              <a href="tel:+917977580785" className="btn-secondary">
                Call +91 7977580785
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}


