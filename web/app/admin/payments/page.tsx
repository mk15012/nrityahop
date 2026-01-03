"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter, Download, Check, Clock, X, AlertCircle } from "lucide-react";
import AdminLayout from "../components/AdminLayout";

const payments = [
  { id: 1, student: "Priya Patel", amount: 2500, date: "2024-01-10", method: "UPI", status: "completed", description: "Kathak - January" },
  { id: 2, student: "Rahul Sharma", amount: 2000, date: "2024-01-08", method: "Cash", status: "completed", description: "Hip-Hop - January" },
  { id: 3, student: "Sneha Gupta", amount: 1500, date: "2024-01-05", method: "Card", status: "completed", description: "Zumba - January" },
  { id: 4, student: "Amit Kumar", amount: 2500, date: "2024-01-15", method: "UPI", status: "pending", description: "Kathak - January" },
  { id: 5, student: "Ananya Singh", amount: 1500, date: "2024-01-12", method: "-", status: "pending", description: "Kids Dance - January" },
  { id: 6, student: "Kavya Nair", amount: 2000, date: "2024-01-03", method: "UPI", status: "failed", description: "Bollywood - January" },
];

const stats = [
  { label: "Total Revenue", value: "₹1,24,500", change: "+12%", trend: "up" },
  { label: "Pending", value: "₹8,500", change: "4 payments", trend: "neutral" },
  { label: "This Month", value: "₹45,000", change: "+8%", trend: "up" },
  { label: "Overdue", value: "₹3,500", change: "2 payments", trend: "down" },
];

export default function PaymentsPage() {
  const [filter, setFilter] = useState("all");

  const filteredPayments = filter === "all" 
    ? payments 
    : payments.filter(p => p.status === filter);

  return (
    <AdminLayout title="Payments" currentPath="/admin/payments">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">Payments</h1>
            <p className="text-white/60">Track and manage payments</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-background-card border border-white/10 text-white/70 rounded-xl hover:text-white hover:border-white/20 transition-all">
            <Download size={18} />
            Export Report
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card p-4"
            >
              <p className="text-white/40 text-sm mb-1">{stat.label}</p>
              <p className="text-2xl font-serif text-white mb-1">{stat.value}</p>
              <p className={`text-sm ${
                stat.trend === "up" ? "text-green-400" : stat.trend === "down" ? "text-red-400" : "text-white/40"
              }`}>
                {stat.change}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {["all", "completed", "pending", "failed"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === status
                  ? "bg-primary-400 text-background"
                  : "bg-background-card text-white/60 hover:text-white"
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Payments Table */}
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
                  <th className="px-6 py-4 font-medium">Description</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Method</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-white/[0.02]">
                    <td className="px-6 py-4">
                      <p className="text-white font-medium">{payment.student}</p>
                    </td>
                    <td className="px-6 py-4 text-white/60">{payment.description}</td>
                    <td className="px-6 py-4 text-white font-medium">₹{payment.amount}</td>
                    <td className="px-6 py-4 text-white/60">{new Date(payment.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-white/60">{payment.method}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        payment.status === "completed"
                          ? "bg-green-500/10 text-green-400"
                          : payment.status === "pending"
                          ? "bg-amber-500/10 text-amber-400"
                          : "bg-red-500/10 text-red-400"
                      }`}>
                        {payment.status === "completed" && <Check size={12} />}
                        {payment.status === "pending" && <Clock size={12} />}
                        {payment.status === "failed" && <X size={12} />}
                        {payment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}

