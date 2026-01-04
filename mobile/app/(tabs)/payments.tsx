import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface Payment {
  id: number;
  date: string;
  amount: number;
  status: string;
  description: string;
}

export default function PaymentsScreen() {
  const [loading, setLoading] = useState(true);
  const [paymentHistory, setPaymentHistory] = useState<Payment[]>([]);
  const [pendingAmount, setPendingAmount] = useState(0);
  const [dueDate, setDueDate] = useState("");

  useFocusEffect(
    useCallback(() => {
      const fetchPayments = async () => {
        try {
          const token = await AsyncStorage.getItem("token");
          if (!token) {
            setLoading(false);
            return;
          }

          // Fetch payments
          const response = await fetch("http://localhost:5000/api/students/me/payments", {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (response.ok) {
            const data = await response.json();
            const payments = (data.payments || []).map((p: any) => ({
              id: p.id,
              date: p.paidAt ? new Date(p.paidAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "",
              amount: p.amount,
              status: p.status.toLowerCase(),
              description: p.description || "Fee Payment",
            }));
            setPaymentHistory(payments);

            // Calculate pending
            const pending = payments.filter((p: Payment) => p.status === "pending");
            const pendingTotal = pending.reduce((sum: number, p: Payment) => sum + p.amount, 0);
            setPendingAmount(pendingTotal);

            // Set due date (10th of next month)
            const today = new Date();
            const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 10);
            setDueDate(nextMonth.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }));
          }
        } catch (error) {
          console.error("Error fetching payments:", error);
        } finally {
          setLoading(false);
        }
      };

      fetchPayments();
    }, [])
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary[400]} />
          <Text style={styles.loadingText}>Loading payments...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const paidPayments = paymentHistory.filter(p => p.status === "completed" || p.status === "paid");

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Payments</Text>
          <Text style={styles.subtitle}>Manage your fees and payments</Text>
        </View>

        {/* Pending Payment Card */}
        {pendingAmount > 0 ? (
          <View style={styles.pendingCard}>
            <View style={styles.pendingHeader}>
              <Ionicons name="alert-circle" size={24} color={Colors.status.warning} />
              <Text style={styles.pendingTitle}>Payment Due</Text>
            </View>
            <View style={styles.pendingDetails}>
              <Text style={styles.pendingAmount}>₹{pendingAmount.toLocaleString()}</Text>
              <Text style={styles.pendingDue}>Due by {dueDate}</Text>
            </View>
            <Pressable style={styles.payButton}>
              <Ionicons name="card" size={20} color={Colors.background.default} />
              <Text style={styles.payButtonText}>Pay Now</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.allPaidCard}>
            <Ionicons name="checkmark-circle" size={48} color={Colors.status.success} />
            <Text style={styles.allPaidTitle}>All Paid Up!</Text>
            <Text style={styles.allPaidSubtitle}>You have no pending payments</Text>
          </View>
        )}

        {/* Payment History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment History</Text>
          {paidPayments.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={48} color={Colors.text.muted} />
              <Text style={styles.emptyStateText}>No payment history yet</Text>
            </View>
          ) : (
            paidPayments.map((payment) => (
              <View key={payment.id} style={styles.historyCard}>
                <View style={styles.historyIcon}>
                  <Ionicons name="checkmark-circle" size={24} color={Colors.status.success} />
                </View>
                <View style={styles.historyDetails}>
                  <Text style={styles.historyDescription}>{payment.description}</Text>
                  <Text style={styles.historyDate}>{payment.date}</Text>
                </View>
                <Text style={styles.historyAmount}>₹{payment.amount.toLocaleString()}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.default,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: Colors.text.muted,
    fontSize: 14,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: Colors.text.primary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.text.secondary,
  },
  pendingCard: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: `${Colors.status.warning}30`,
  },
  pendingHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  pendingTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.status.warning,
    marginLeft: 8,
  },
  pendingDetails: {
    marginBottom: 20,
  },
  pendingAmount: {
    fontSize: 36,
    fontWeight: "bold",
    color: Colors.text.primary,
  },
  pendingDue: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 4,
  },
  payButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.status.warning,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  payButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.background.default,
  },
  allPaidCard: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
  },
  allPaidTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.text.primary,
    marginTop: 12,
  },
  allPaidSubtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 4,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text.primary,
    marginBottom: 16,
  },
  historyCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: `${Colors.status.success}20`,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  historyDetails: {
    flex: 1,
  },
  historyDescription: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  historyDate: {
    fontSize: 13,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  historyAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.status.success,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyStateText: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 12,
  },
});
