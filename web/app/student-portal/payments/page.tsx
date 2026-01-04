"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CreditCard, Check, Clock, AlertCircle, Download, Loader2 } from "lucide-react";
import StudentLayout from "../components/StudentLayout";

interface Payment {
  id: number;
  description: string;
  amount: number;
  date?: string;
  dueDate?: string;
  status: string;
  method?: string;
}

export default function PaymentsPage() {
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<Payment[]>([]);

  useEffect(() => {
    // Simulate API call - in production, fetch from /api/students/me/payments
    const fetchPayments = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }

        // For now, return empty - will be populated when admin creates subscriptions
        // In future: fetch from actual payments API
        setPayments([]);
      } catch (error) {
        console.error("Failed to fetch payments:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const pendingAmount = payments.filter(p => p.status === "pending").reduce((sum, p) => sum + p.amount, 0);
  const paidAmount = payments.filter(p => p.status === "paid").reduce((sum, p) => sum + p.amount, 0);

  if (loading) {
    return (
      <StudentLayout title="Payments" currentPath="/student-portal/payments">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
          <span className="ml-3 text-white/60">Loading payments...</span>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout title="Payments" currentPath="/student-portal/payments">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-serif text-white">Payments</h1>
          <p className="text-white/60">View and manage your payments</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-5"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Clock size={20} className="text-amber-400" />
              </div>
              <span className="text-white/60">Pending</span>
            </div>
            <p className="text-2xl font-serif text-white">₹{pendingAmount.toLocaleString()}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-5"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                <Check size={20} className="text-green-400" />
              </div>
              <span className="text-white/60">Paid</span>
            </div>
            <p className="text-2xl font-serif text-white">₹{paidAmount.toLocaleString()}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-5"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <CreditCard size={20} className="text-blue-400" />
              </div>
              <span className="text-white/60">Total</span>
            </div>
            <p className="text-2xl font-serif text-white">₹{(pendingAmount + paidAmount).toLocaleString()}</p>
          </motion.div>
        </div>

        {/* Payment History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-6"
        >
          <h2 className="text-lg font-serif text-white mb-4">Payment History</h2>
          
          {payments.length === 0 ? (
            <div className="text-center py-12">
              <CreditCard className="w-16 h-16 text-white/20 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">No Payment Records</h3>
              <p className="text-white/60">
                Your payment history will appear here once you enroll in classes and make payments.
              </p>
              <a 
                href="/student-portal/explore" 
                className="inline-block mt-4 px-6 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all"
              >
                Explore Classes
              </a>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-white/40 text-sm border-b border-white/5">
                    <th className="text-left py-3 px-4">Description</th>
                    <th className="text-left py-3 px-4">Date</th>
                    <th className="text-left py-3 px-4">Amount</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Method</th>
                    <th className="text-left py-3 px-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-b border-white/5 hover:bg-background-light">
                      <td className="py-3 px-4 text-white">{payment.description}</td>
                      <td className="py-3 px-4 text-white/60">{payment.date || payment.dueDate}</td>
                      <td className="py-3 px-4 text-white font-medium">₹{payment.amount.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          payment.status === "paid"
                            ? "bg-green-500/10 text-green-400"
                            : "bg-amber-500/10 text-amber-400"
                        }`}>
                          {payment.status === "paid" ? <Check size={12} /> : <Clock size={12} />}
                          {payment.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-white/60">{payment.method || "-"}</td>
                      <td className="py-3 px-4">
                        {payment.status === "paid" && (
                          <button className="text-blue-400 hover:text-blue-300">
                            <Download size={16} />
                          </button>
                        )}
                        {payment.status === "pending" && (
                          <button className="px-3 py-1 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-400">
                            Pay Now
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </StudentLayout>
  );
}
