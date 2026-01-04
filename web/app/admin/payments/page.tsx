"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Filter, Download, Check, Clock, X, AlertCircle, Loader2 } from "lucide-react";
import AdminLayout from "../components/AdminLayout";

interface Payment {
  id: number;
  student: string;
  amount: number;
  date: string;
  method: string;
  status: string;
  description: string;
}

interface Stats {
  totalRevenue: number;
  pending: number;
  pendingCount: number;
  thisMonth: number;
  overdue: number;
  overdueCount: number;
}

export default function PaymentsPage() {
  const [filter, setFilter] = useState("all");
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:5000/api/payments", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          const formattedPayments = (data.payments || []).map((p: any) => ({
            id: p.id,
            student: `${p.user?.firstName || ""} ${p.user?.lastName || ""}`.trim() || "Unknown",
            amount: p.amount || 0,
            date: p.paidAt ? new Date(p.paidAt).toLocaleDateString() : new Date(p.createdAt).toLocaleDateString(),
            method: p.method || "-",
            status: (p.status || "pending").toLowerCase(),
            description: p.description || "Fee Payment",
          }));
          setPayments(formattedPayments);

          // Calculate stats
          const completed = formattedPayments.filter((p: Payment) => p.status === "completed");
          const pending = formattedPayments.filter((p: Payment) => p.status === "pending");
          const failed = formattedPayments.filter((p: Payment) => p.status === "failed");
          
          const today = new Date();
          const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
          const thisMonthPayments = completed.filter((p: Payment) => new Date(p.date) >= startOfMonth);

          setStats({
            totalRevenue: completed.reduce((sum: number, p: Payment) => sum + p.amount, 0),
            pending: pending.reduce((sum: number, p: Payment) => sum + p.amount, 0),
            pendingCount: pending.length,
            thisMonth: thisMonthPayments.reduce((sum: number, p: Payment) => sum + p.amount, 0),
            overdue: failed.reduce((sum: number, p: Payment) => sum + p.amount, 0),
            overdueCount: failed.length,
          });
        }
      } catch (error) {
        console.error("Error fetching payments:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, []);

  const filteredPayments = filter === "all" 
    ? payments 
    : payments.filter(p => p.status === filter);

  const displayStats = stats ? [
    { label: "Total Revenue", value: `₹${stats.totalRevenue.toLocaleString()}`, change: "", trend: "neutral" },
    { label: "Pending", value: `₹${stats.pending.toLocaleString()}`, change: `${stats.pendingCount} payments`, trend: "neutral" },
    { label: "This Month", value: `₹${stats.thisMonth.toLocaleString()}`, change: "", trend: "up" },
    { label: "Failed", value: `₹${stats.overdue.toLocaleString()}`, change: `${stats.overdueCount} payments`, trend: "down" },
  ] : [];

  if (loading) {
    return (
      <AdminLayout title="Payments" currentPath="/admin/payments">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
          <span className="ml-3 text-white/60">Loading payments...</span>
        </div>
      </AdminLayout>
    );
  }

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
          {displayStats.map((stat, index) => (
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
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-white/40">
                      No payments found
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-white/[0.02]">
                      <td className="px-6 py-4 text-white">{payment.student}</td>
                      <td className="px-6 py-4 text-white/60">{payment.description}</td>
                      <td className="px-6 py-4 text-white font-medium">₹{payment.amount.toLocaleString()}</td>
                      <td className="px-6 py-4 text-white/60">{payment.date}</td>
                      <td className="px-6 py-4 text-white/60">{payment.method}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
