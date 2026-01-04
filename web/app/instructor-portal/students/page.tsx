"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Users, Mail, Phone, ChevronDown, Loader2 } from "lucide-react";
import InstructorLayout from "../components/InstructorLayout";

interface Student {
  id: number;
  name: string;
  email: string;
  phone: string;
  class: string;
  attendance: number;
  joined: string;
}

export default function InstructorStudentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<string[]>(["All Classes"]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem("token");
        
        // Fetch instructor's batches and their students
        const response = await fetch("http://localhost:5000/api/dashboard/instructor", {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        if (response.ok) {
          const data = await response.json();
          const allStudents: Student[] = [];
          const classNames = new Set<string>(["All Classes"]);

          // For each batch, we need to get students
          for (const batch of data.batches || []) {
            const className = batch.class?.name || "Dance Class";
            classNames.add(className);

            // Fetch enrollments for this batch
            const enrollResponse = await fetch(`http://localhost:5000/api/batches/${batch.id}/enrollments`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            
            if (enrollResponse.ok) {
              const enrollData = await enrollResponse.json();
              for (const enrollment of enrollData.enrollments || []) {
                const student = enrollment.student;
                if (student) {
                  const existingStudent = allStudents.find(s => s.id === student.id);
                  if (!existingStudent) {
                    allStudents.push({
                      id: student.id,
                      name: `${student.user?.firstName || ""} ${student.user?.lastName || ""}`.trim() || "Student",
                      email: student.user?.email || "",
                      phone: student.user?.phone || "",
                      class: className,
                      attendance: 90, // Placeholder
                      joined: enrollment.createdAt ? new Date(enrollment.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "N/A",
                    });
                  }
                }
              }
            }
          }

          setStudents(allStudents);
          setClasses(Array.from(classNames));
        }
      } catch (error) {
        console.error("Error fetching students:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const filteredStudents = students.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass = selectedClass === "All Classes" || s.class === selectedClass;
    return matchesSearch && matchesClass;
  });

  if (loading) {
    return (
      <InstructorLayout title="My Students" currentPath="/instructor-portal/students">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
          <span className="ml-3 text-white/60">Loading students...</span>
        </div>
      </InstructorLayout>
    );
  }

  return (
    <InstructorLayout title="My Students" currentPath="/instructor-portal/students">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">My Students</h1>
            <p className="text-white/60">Students enrolled in your classes</p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Users size={18} className="text-purple-400" />
            <span className="text-white">{students.length} total students</span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-background-card border border-white/10 rounded-xl text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-purple-400"
            />
          </div>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-4 py-2.5 bg-background-card border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-purple-400"
          >
            {classes.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>
        </div>

        {/* Students List */}
        {filteredStudents.length === 0 ? (
          <div className="text-center py-12 text-white/40">
            <p>No students found</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-background-light">
                  <tr className="text-white/60 text-sm text-left">
                    <th className="px-6 py-4 font-medium">Student</th>
                    <th className="px-6 py-4 font-medium">Contact</th>
                    <th className="px-6 py-4 font-medium">Class</th>
                    <th className="px-6 py-4 font-medium">Attendance</th>
                    <th className="px-6 py-4 font-medium">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-white/[0.02]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400/50 to-purple-600/50 flex items-center justify-center text-white font-medium">
                            {student.name[0]}
                          </div>
                          <span className="text-white font-medium">{student.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <div className="flex items-center gap-2 text-white/60">
                            <Mail size={14} />
                            {student.email || "N/A"}
                          </div>
                          <div className="flex items-center gap-2 text-white/40 mt-1">
                            <Phone size={14} />
                            {student.phone || "N/A"}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-white/60">{student.class}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          student.attendance >= 90
                            ? "bg-green-500/10 text-green-400"
                            : student.attendance >= 75
                            ? "bg-amber-500/10 text-amber-400"
                            : "bg-red-500/10 text-red-400"
                        }`}>
                          {student.attendance}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-white/40">{student.joined}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </InstructorLayout>
  );
}
