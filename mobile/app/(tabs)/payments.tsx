import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";

const paymentHistory = [
  { id: 1, date: "Dec 5, 2025", amount: 2000, status: "paid", description: "December Fees" },
  { id: 2, date: "Nov 3, 2025", amount: 2000, status: "paid", description: "November Fees" },
  { id: 3, date: "Oct 5, 2025", amount: 2000, status: "paid", description: "October Fees" },
];

export default function PaymentsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Payments</Text>
          <Text style={styles.subtitle}>Manage your fees and payments</Text>
        </View>

        {/* Pending Payment Card */}
        <View style={styles.pendingCard}>
          <View style={styles.pendingHeader}>
            <Ionicons name="alert-circle" size={24} color={Colors.status.warning} />
            <Text style={styles.pendingTitle}>Payment Due</Text>
          </View>
          <View style={styles.pendingDetails}>
            <Text style={styles.pendingAmount}>₹2,000</Text>
            <Text style={styles.pendingDue}>Due by January 10, 2026</Text>
          </View>
          <Pressable style={styles.payButton}>
            <Ionicons name="card" size={20} color={Colors.background.default} />
            <Text style={styles.payButtonText}>Pay Now</Text>
          </Pressable>
        </View>

        {/* Fee Structure */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fee Structure</Text>
          <View style={styles.feeCard}>
            {[
              { label: "Kathak (Monthly)", amount: "₹2,000" },
              { label: "Registration (One-time)", amount: "₹500" },
              { label: "Costume (Annual)", amount: "₹1,500" },
            ].map((fee, index) => (
              <View
                key={index}
                style={[styles.feeRow, index < 2 && styles.feeRowBorder]}
              >
                <Text style={styles.feeLabel}>{fee.label}</Text>
                <Text style={styles.feeAmount}>{fee.amount}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Payment History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment History</Text>
          {paymentHistory.map((payment) => (
            <View key={payment.id} style={styles.historyCard}>
              <View style={styles.historyIcon}>
                <Ionicons name="checkmark-circle" size={24} color={Colors.status.success} />
              </View>
              <View style={styles.historyDetails}>
                <Text style={styles.historyDescription}>{payment.description}</Text>
                <Text style={styles.historyDate}>{payment.date}</Text>
              </View>
              <Text style={styles.historyAmount}>₹{payment.amount}</Text>
            </View>
          ))}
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
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 4,
  },
  pendingCard: {
    marginHorizontal: 20,
    backgroundColor: "rgba(245,158,11,0.1)",
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.2)",
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
  },
  pendingHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  pendingTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.status.warning,
  },
  pendingDetails: {
    marginBottom: 20,
  },
  pendingAmount: {
    fontSize: 40,
    fontWeight: "700",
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
    gap: 8,
    backgroundColor: Colors.status.warning,
    paddingVertical: 16,
    borderRadius: 16,
  },
  payButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.background.default,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text.primary,
    marginBottom: 16,
  },
  feeCard: {
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    padding: 20,
  },
  feeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  feeRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  feeLabel: {
    fontSize: 15,
    color: Colors.text.secondary,
  },
  feeAmount: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.primary,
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
    marginRight: 12,
  },
  historyDetails: {
    flex: 1,
  },
  historyDescription: {
    fontSize: 15,
    fontWeight: "500",
    color: Colors.text.primary,
  },
  historyDate: {
    fontSize: 13,
    color: Colors.text.muted,
    marginTop: 2,
  },
  historyAmount: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.status.success,
  },
});

