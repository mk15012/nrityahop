"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Download,
  TrendingUp,
  Users,
  DollarSign,
  Calendar,
  BarChart3,
  FileSpreadsheet,
  Loader2,
  CheckCircle,
  Clock,
  UserPlus,
} from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { showSuccess, showError } from "@/lib/alerts";

interface ReportType {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
  endpoint: string;
}

const reportTypes: ReportType[] = [
  {
    id: "revenue",
    title: "Revenue Report",
    description: "Monthly revenue breakdown with payment details",
    icon: DollarSign,
    color: "bg-green-500/10 text-green-400",
    endpoint: "/api/reports/download/revenue",
  },
  {
    id: "attendance",
    title: "Attendance Report",
    description: "Student attendance records and analytics",
    icon: CheckCircle,
    color: "bg-blue-500/10 text-blue-400",
    endpoint: "/api/reports/download/attendance",
  },
  {
    id: "enrollment",
    title: "Enrollment Report",
    description: "New enrollments by class and time period",
    icon: UserPlus,
    color: "bg-purple-500/10 text-purple-400",
    endpoint: "/api/reports/download/enrollment",
  },
  {
    id: "class-performance",
    title: "Class Performance",
    description: "Classes ranked by attendance and enrollment",
    icon: BarChart3,
    color: "bg-amber-500/10 text-amber-400",
    endpoint: "/api/reports/download/class-performance",
  },
  {
    id: "students",
    title: "Students List",
    description: "Complete list of all registered students",
    icon: Users,
    color: "bg-cyan-500/10 text-cyan-400",
    endpoint: "/api/reports/download/students",
  },
];

interface ReportData {
  summary: {
    totalStudents: number;
    activeStudents: number;
    totalInstructors: number;
    totalClasses: number;
    totalBatches: number;
    totalRevenue: number;
    avgAttendance: number;
    enrollmentsThisMonth: number;
  };
  charts: {
    monthlyRevenue: number[];
    monthlyEnrollments: number[];
    topClasses: { name: string; count: number }[];
  };
  recentEnrollments: {
    id: number;
    studentName: string;
    className: string;
    enrolledAt: string;
  }[];
}

export default function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [reportData, setReportData] = useState<ReportData | null>(null);

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const response = await fetch("http://localhost:5000/api/reports/data", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const data = await response.json();
          setReportData(data);
        }
      } catch (error) {
        console.error("Error fetching report data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, []);

  const handleDownload = async (report: ReportType) => {
    setDownloading(report.id);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:5000${report.endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${report.id}-report-${new Date().toISOString().split("T")[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
        showSuccess("Download Complete!", `${report.title} has been downloaded.`);
      } else {
        showError("Download Failed", "Could not generate the report. Please try again.");
      }
    } catch (error) {
      showError("Download Failed", "An error occurred while downloading the report.");
    } finally {
      setDownloading(null);
    }
  };

  // Get last 6 month names
  const getLastSixMonths = () => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const result = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      result.push(months[d.getMonth()]);
    }
    return result;
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
    return `₹${amount}`;
  };

  const maxRevenue = Math.max(...(reportData?.charts.monthlyRevenue || [1]), 1);
  const maxEnrollments = Math.max(...(reportData?.charts.monthlyEnrollments || [1]), 1);

  return (
    <AdminLayout title="Reports" currentPath="/admin/reports">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-serif text-white">Reports & Analytics</h1>
          <p className="text-white/60">View insights and download reports</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Total Revenue (YTD)",
              value: formatCurrency(reportData?.summary.totalRevenue || 0),
              icon: DollarSign,
              color: "text-green-400",
            },
            {
              label: "Active Students",
              value: reportData?.summary.activeStudents || 0,
              icon: Users,
              color: "text-blue-400",
            },
            {
              label: "Avg Attendance",
              value: `${reportData?.summary.avgAttendance || 0}%`,
              icon: CheckCircle,
              color: "text-purple-400",
            },
            {
              label: "New Enrollments",
              value: reportData?.summary.enrollmentsThisMonth || 0,
              subLabel: "this month",
              icon: UserPlus,
              color: "text-amber-400",
            },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-white/40 text-sm">{stat.label}</p>
                <stat.icon size={18} className={stat.color} />
              </div>
              <p className="text-2xl font-serif text-white">
                {loading ? <span className="animate-pulse">...</span> : stat.value}
              </p>
              {stat.subLabel && <p className="text-white/40 text-xs">{stat.subLabel}</p>}
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-serif text-white">Revenue Trend</h2>
              <span className="text-xs text-white/40">Last 6 months</span>
            </div>
            <div className="h-48 flex items-end justify-around gap-2">
              {(reportData?.charts.monthlyRevenue || [0, 0, 0, 0, 0, 0]).map((value, index) => {
                const height = (value / maxRevenue) * 100;
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-xs text-white/40">{formatCurrency(value)}</span>
                    <div
                      className="w-full bg-gradient-to-t from-green-500/40 to-green-400/20 rounded-t-lg transition-all"
                      style={{ height: `${Math.max(height, 5)}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-around mt-2 text-white/40 text-sm">
              {getLastSixMonths().map((month, i) => (
                <span key={i}>{month}</span>
              ))}
            </div>
          </motion.div>

          {/* Enrollments Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-serif text-white">Enrollment Trend</h2>
              <span className="text-xs text-white/40">Last 6 months</span>
            </div>
            <div className="h-48 flex items-end justify-around gap-2">
              {(reportData?.charts.monthlyEnrollments || [0, 0, 0, 0, 0, 0]).map((value, index) => {
                const height = (value / maxEnrollments) * 100;
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-xs text-white/40">{value}</span>
                    <div
                      className="w-full bg-gradient-to-t from-purple-500/40 to-purple-400/20 rounded-t-lg transition-all"
                      style={{ height: `${Math.max(height, 5)}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-around mt-2 text-white/40 text-sm">
              {getLastSixMonths().map((month, i) => (
                <span key={i}>{month}</span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Top Classes & Recent Enrollments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Classes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6"
          >
            <h2 className="text-lg font-serif text-white mb-4">Top Classes by Enrollment</h2>
            {loading ? (
              <div className="animate-pulse space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-8 bg-white/5 rounded" />
                ))}
              </div>
            ) : (reportData?.charts.topClasses || []).length === 0 ? (
              <p className="text-white/40 text-center py-8">No enrollment data yet</p>
            ) : (
              <div className="space-y-3">
                {reportData?.charts.topClasses.map((cls, index) => {
                  const maxCount = reportData.charts.topClasses[0]?.count || 1;
                  const width = (cls.count / maxCount) * 100;
                  return (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-white text-sm">{cls.name}</span>
                        <span className="text-white/60 text-sm">{cls.count} students</span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary-400/60 to-primary-400 rounded-full"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* Recent Enrollments */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="card p-6"
          >
            <h2 className="text-lg font-serif text-white mb-4">Recent Enrollments</h2>
            {loading ? (
              <div className="animate-pulse space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-12 bg-white/5 rounded" />
                ))}
              </div>
            ) : (reportData?.recentEnrollments || []).length === 0 ? (
              <p className="text-white/40 text-center py-8">No recent enrollments</p>
            ) : (
              <div className="space-y-3">
                {reportData?.recentEnrollments.slice(0, 5).map((enrollment) => (
                  <div
                    key={enrollment.id}
                    className="flex items-center justify-between p-3 bg-background-light rounded-lg"
                  >
                    <div>
                      <p className="text-white text-sm font-medium">{enrollment.studentName}</p>
                      <p className="text-white/40 text-xs">{enrollment.className}</p>
                    </div>
                    <div className="flex items-center gap-1 text-white/40 text-xs">
                      <Clock size={12} />
                      {new Date(enrollment.enrolledAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Downloadable Reports */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-lg font-serif text-white mb-4">Download Reports</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reportTypes.map((report, index) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.05 }}
                className="card p-5 hover:border-primary-400/30 transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-11 h-11 rounded-xl ${report.color} flex items-center justify-center flex-shrink-0`}>
                    <report.icon size={22} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-medium mb-1">{report.title}</h3>
                    <p className="text-white/40 text-sm mb-3 line-clamp-2">{report.description}</p>
                    <button
                      onClick={() => handleDownload(report)}
                      disabled={downloading === report.id}
                      className="flex items-center gap-2 text-primary-400 text-sm hover:underline disabled:opacity-50"
                    >
                      {downloading === report.id ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <FileSpreadsheet size={14} />
                          Download CSV
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Summary Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card p-6"
        >
          <h2 className="text-lg font-serif text-white mb-4">Quick Summary</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              { label: "Total Students", value: reportData?.summary.totalStudents || 0 },
              { label: "Active Students", value: reportData?.summary.activeStudents || 0 },
              { label: "Instructors", value: reportData?.summary.totalInstructors || 0 },
              { label: "Active Classes", value: reportData?.summary.totalClasses || 0 },
              { label: "Active Batches", value: reportData?.summary.totalBatches || 0 },
              { label: "Avg Attendance", value: `${reportData?.summary.avgAttendance || 0}%` },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <p className="text-2xl font-serif text-white mb-1">
                  {loading ? <span className="animate-pulse">-</span> : stat.value}
                </p>
                <p className="text-white/40 text-xs">{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
