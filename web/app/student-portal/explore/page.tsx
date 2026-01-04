"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Clock, Users, Award, Search, Filter, Star, ArrowRight, Loader2 } from "lucide-react";
import StudentLayout from "../components/StudentLayout";
import { showSuccess, showConfirm, showError } from "@/lib/alerts";

interface ClassItem {
  id: number;
  name: string;
  category: string;
  instructor: string;
  level: string;
  duration: string;
  schedule: string;
  fee: number;
  description: string;
  enrolled: boolean;
  students: number;
}

export default function ExploreClassesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [enrollingId, setEnrollingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        // Fetch all batches/classes
        const response = await fetch("http://localhost:5000/api/batches", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const data = await response.json();
          const batches = data.batches || [];

          // Get user's enrollments
          const enrollResponse = await fetch("http://localhost:5000/api/students/me/enrollments", {
            headers: { Authorization: `Bearer ${token}` },
          });
          let enrolledBatchIds: number[] = [];
          if (enrollResponse.ok) {
            const enrollData = await enrollResponse.json();
            enrolledBatchIds = (enrollData.enrollments || []).map((e: any) => e.batchId);
          }

          // Transform batches to class items
          const classItems: ClassItem[] = batches.map((batch: any) => ({
            id: batch.id,
            name: batch.class?.danceStyle?.name || batch.class?.name || "Unknown",
            category: batch.class?.danceStyle?.category || "General",
            instructor: batch.instructor?.user ? 
              `${batch.instructor.user.firstName} ${batch.instructor.user.lastName}` : "TBA",
            level: batch.level || "All Levels",
            duration: "1 hour",
            schedule: formatSchedule(batch.days, batch.startTime),
            fee: batch.fee || 2000,
            description: batch.class?.description || "Join this exciting dance class!",
            enrolled: enrolledBatchIds.includes(batch.id),
            students: batch._count?.enrollments || 0,
          }));

          setClasses(classItems);

          // Extract unique categories
          const uniqueCategories = ["All", ...new Set(classItems.map(c => c.category))];
          setCategories(uniqueCategories);
        }
      } catch (error) {
        console.error("Error fetching classes:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchClasses();
  }, []);

  const formatSchedule = (days: string | string[], startTime: string) => {
    try {
      const dayArray = typeof days === "string" ? JSON.parse(days) : days;
      const dayAbbrevs = (dayArray || []).map((d: string) => d.slice(0, 3)).join(", ");
      return `${dayAbbrevs} • ${startTime || "TBA"}`;
    } catch {
      return "Schedule TBA";
    }
  };

  const filteredClasses = classes.filter((cls) => {
    const matchesSearch = cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.instructor.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || cls.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleEnroll = async (classItem: ClassItem) => {
    const confirmed = await showConfirm(
      `Enroll in ${classItem.name}?`,
      `Monthly fee: ₹${classItem.fee}\nSchedule: ${classItem.schedule}\nInstructor: ${classItem.instructor}`,
      "Yes, Enroll Me!",
      "Cancel"
    );

    if (confirmed) {
      setEnrollingId(classItem.id);
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:5000/api/enrollments", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ batchId: classItem.id }),
        });

        if (response.ok) {
          setClasses(prev => prev.map(c => 
            c.id === classItem.id ? { ...c, enrolled: true } : c
          ));
          showSuccess(
            "Enrolled Successfully! 🎉",
            `You are now enrolled in ${classItem.name}. Check your classes to see the schedule.`
          );
        } else {
          const errorData = await response.json();
          showError("Enrollment Failed", errorData.error || "Please try again later.");
        }
      } catch (error) {
        showError("Enrollment Failed", "Please try again later.");
      } finally {
        setEnrollingId(null);
      }
    }
  };

  return (
    <StudentLayout title="Explore Classes" currentPath="/student-portal/explore">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-serif text-white">Explore Classes</h1>
          <p className="text-white/60">Discover and enroll in new dance styles</p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={20} />
            <input
              type="text"
              placeholder="Search classes or instructors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-background-light border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? "bg-primary-400 text-background"
                    : "bg-background-light text-white/60 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="h-32 bg-white/10 rounded-xl mb-4" />
                <div className="h-6 bg-white/10 rounded w-3/4 mb-2" />
                <div className="h-4 bg-white/10 rounded w-1/2 mb-4" />
                <div className="h-10 bg-white/10 rounded" />
              </div>
            ))}
          </div>
        ) : filteredClasses.length === 0 ? (
          <div className="card p-12 text-center">
            <Search className="w-12 h-12 text-white/20 mx-auto mb-4" />
            <h3 className="text-white/60 mb-2">No Classes Found</h3>
            <p className="text-white/40 text-sm">Try adjusting your search or filters</p>
          </div>
        ) : (
          /* Classes Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredClasses.map((cls, index) => (
              <motion.div
                key={cls.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="card overflow-hidden group"
              >
                {/* Class Header */}
                <div className="h-32 bg-gradient-to-br from-primary-400/20 to-primary-400/5 p-4 flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <span className="px-2 py-1 bg-background/60 backdrop-blur-sm rounded-lg text-xs text-white/80">
                      {cls.category}
                    </span>
                    {cls.enrolled && (
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs">
                        Enrolled
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-serif text-white">{cls.name}</h3>
                    <p className="text-white/60 text-sm">with {cls.instructor}</p>
                  </div>
                </div>

                {/* Class Details */}
                <div className="p-4 space-y-4">
                  <p className="text-white/60 text-sm line-clamp-2">{cls.description}</p>

                  <div className="flex flex-wrap gap-3 text-sm">
                    <div className="flex items-center gap-1 text-white/60">
                      <Clock size={14} />
                      <span>{cls.schedule}</span>
                    </div>
                    <div className="flex items-center gap-1 text-white/60">
                      <Users size={14} />
                      <span>{cls.students} students</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-white/60 text-sm">
                    <Award size={14} />
                    <span>{cls.level}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <div>
                      <span className="text-2xl font-serif text-primary-400">₹{cls.fee}</span>
                      <span className="text-white/40 text-sm">/month</span>
                    </div>
                    {cls.enrolled ? (
                      <span className="px-4 py-2 bg-green-500/10 text-green-400 rounded-xl text-sm font-medium">
                        ✓ Enrolled
                      </span>
                    ) : (
                      <button
                        onClick={() => handleEnroll(cls)}
                        disabled={enrollingId === cls.id}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-400 text-background rounded-xl text-sm font-medium hover:bg-primary-300 transition-all disabled:opacity-50"
                      >
                        {enrollingId === cls.id ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            Enrolling...
                          </>
                        ) : (
                          <>
                            Enroll Now
                            <ArrowRight size={16} />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Support Link */}
        <div className="card p-6 text-center">
          <p className="text-white/60 mb-4">Need help choosing a class or have questions?</p>
          <a
            href="/student-portal/support"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-400/10 text-primary-400 rounded-xl hover:bg-primary-400/20 transition-all"
          >
            Contact Support
            <ArrowRight size={18} />
          </a>
        </div>
      </div>
    </StudentLayout>
  );
}
