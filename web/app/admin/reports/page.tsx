"use client";

import { motion } from "framer-motion";
import { Download, TrendingUp, Users, DollarSign, Calendar, BarChart3 } from "lucide-react";
import AdminLayout from "../components/AdminLayout";

const reports = [
  { title: "Revenue Report", description: "Monthly revenue breakdown", icon: DollarSign, color: "bg-green-500/10 text-green-400" },
  { title: "Attendance Report", description: "Student attendance analytics", icon: Users, color: "bg-blue-500/10 text-blue-400" },
  { title: "Enrollment Report", description: "New enrollments by class", icon: TrendingUp, color: "bg-purple-500/10 text-purple-400" },
  { title: "Class Performance", description: "Classes ranked by attendance", icon: BarChart3, color: "bg-amber-500/10 text-amber-400" },
];

const quickStats = [
  { label: "Total Revenue (YTD)", value: "₹12,45,000" },
  { label: "Active Students", value: "523" },
  { label: "Classes This Month", value: "248" },
  { label: "Avg Attendance", value: "87%" },
];

export default function ReportsPage() {
  return (
    <AdminLayout title="Reports" currentPath="/admin/reports">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">Reports & Analytics</h1>
            <p className="text-white/60">View insights and download reports</p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickStats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card p-4"
            >
              <p className="text-white/40 text-sm mb-1">{stat.label}</p>
              <p className="text-2xl font-serif text-white">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Reports Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reports.map((report, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card p-6 hover:border-primary-400/30 transition-all cursor-pointer"
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl ${report.color} flex items-center justify-center`}>
                  <report.icon size={24} />
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-medium mb-1">{report.title}</h3>
                  <p className="text-white/40 text-sm mb-4">{report.description}</p>
                  <button className="flex items-center gap-2 text-primary-400 text-sm hover:underline">
                    <Download size={14} />
                    Download Report
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Placeholder Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-6"
        >
          <h2 className="text-lg font-serif text-white mb-4">Revenue Trend (Last 6 Months)</h2>
          <div className="h-64 flex items-end justify-around gap-4">
            {[65, 80, 70, 90, 85, 100].map((height, index) => (
              <div
                key={index}
                className="flex-1 bg-gradient-to-t from-primary-400/20 to-primary-400/5 rounded-t-lg relative"
                style={{ height: `${height}%` }}
              >
                <div 
                  className="absolute bottom-0 left-0 right-0 bg-primary-400/50 rounded-t-lg"
                  style={{ height: `${height * 0.3}%` }}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-around mt-4 text-white/40 text-sm">
            <span>Aug</span>
            <span>Sep</span>
            <span>Oct</span>
            <span>Nov</span>
            <span>Dec</span>
            <span>Jan</span>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}

