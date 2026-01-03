import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";

// Mock data
const upcomingClasses = [
  { id: 1, name: "Kathak", time: "5:00 PM", instructor: "Varsha", isNext: true },
  { id: 2, name: "Bollywood", time: "6:00 PM", instructor: "Rupesh", isNext: false },
];

const quickStats = [
  { label: "Attendance", value: "85%", icon: "checkmark-circle", color: Colors.status.success },
  { label: "Classes", value: "12", icon: "calendar", color: Colors.status.info },
  { label: "Due", value: "₹2K", icon: "card", color: Colors.status.warning },
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>Priya! 👋</Text>
          </View>
          <Pressable style={styles.notificationButton}>
            <Ionicons name="notifications-outline" size={24} color={Colors.text.primary} />
            <View style={styles.notificationBadge} />
          </Pressable>
        </View>

        {/* Next Class Card */}
        <View style={styles.nextClassCard}>
          <View style={styles.nextClassHeader}>
            <View style={styles.nextClassBadge}>
              <Text style={styles.nextClassBadgeText}>NEXT CLASS</Text>
            </View>
            <Text style={styles.nextClassTime}>Today, 5:00 PM</Text>
          </View>
          <Text style={styles.nextClassName}>Kathak</Text>
          <Text style={styles.nextClassInstructor}>with Varsha • Studio A</Text>
          <Pressable style={styles.nextClassButton}>
            <Text style={styles.nextClassButtonText}>Mark Attendance</Text>
            <Ionicons name="qr-code" size={18} color={Colors.background.default} />
          </Pressable>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          {quickStats.map((stat, index) => (
            <View key={index} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                <Ionicons name={stat.icon as any} size={20} color={stat.color} />
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Upcoming Classes */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today&apos;s Classes</Text>
            <Pressable>
              <Text style={styles.seeAllText}>See All</Text>
            </Pressable>
          </View>

          {upcomingClasses.map((cls) => (
            <View
              key={cls.id}
              style={[styles.classCard, cls.isNext && styles.classCardActive]}
            >
              <View style={styles.classTime}>
                <Text style={[styles.classTimeText, cls.isNext && styles.classTimeTextActive]}>
                  {cls.time}
                </Text>
              </View>
              <View style={styles.classInfo}>
                <Text style={styles.className}>{cls.name}</Text>
                <Text style={styles.classInstructor}>with {cls.instructor}</Text>
              </View>
              {cls.isNext && (
                <View style={styles.nextBadge}>
                  <Text style={styles.nextBadgeText}>Next</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {[
              { icon: "videocam", label: "Practice Videos", color: Colors.primary[400] },
              { icon: "calendar-outline", label: "Schedule", color: Colors.status.info },
              { icon: "card-outline", label: "Pay Fees", color: Colors.status.warning },
              { icon: "chatbubble-outline", label: "Contact", color: Colors.accent.gold },
            ].map((action, index) => (
              <Pressable key={index} style={styles.actionCard}>
                <View style={[styles.actionIcon, { backgroundColor: `${action.color}15` }]}>
                  <Ionicons name={action.icon as any} size={24} color={action.color} />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Payment Reminder */}
        <View style={styles.paymentCard}>
          <View style={styles.paymentIcon}>
            <Ionicons name="alert-circle" size={24} color={Colors.status.warning} />
          </View>
          <View style={styles.paymentInfo}>
            <Text style={styles.paymentTitle}>Payment Due</Text>
            <Text style={styles.paymentSubtitle}>₹2,000 due by Jan 10</Text>
          </View>
          <Pressable style={styles.payButton}>
            <Text style={styles.payButtonText}>Pay Now</Text>
          </Pressable>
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
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  greeting: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  userName: {
    fontSize: 24,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.background.card,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary[400],
  },
  nextClassCard: {
    backgroundColor: Colors.primary[400],
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
  },
  nextClassHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  nextClassBadge: {
    backgroundColor: "rgba(0,0,0,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  nextClassBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.background.default,
    letterSpacing: 1,
  },
  nextClassTime: {
    fontSize: 14,
    color: Colors.background.default,
    opacity: 0.8,
  },
  nextClassName: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.background.default,
    marginBottom: 4,
  },
  nextClassInstructor: {
    fontSize: 14,
    color: Colors.background.default,
    opacity: 0.8,
    marginBottom: 20,
  },
  nextClassButton: {
    backgroundColor: Colors.background.default,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
  },
  nextClassButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.primary[400],
  },
  statsContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    padding: 16,
    alignItems: "center",
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.text.muted,
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  seeAllText: {
    fontSize: 14,
    color: Colors.primary[400],
  },
  classCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  classCardActive: {
    borderWidth: 1,
    borderColor: Colors.primary[400],
    backgroundColor: "rgba(45,212,191,0.05)",
  },
  classTime: {
    width: 70,
  },
  classTimeText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text.secondary,
  },
  classTimeTextActive: {
    color: Colors.primary[400],
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  classInstructor: {
    fontSize: 13,
    color: Colors.text.muted,
    marginTop: 2,
  },
  nextBadge: {
    backgroundColor: Colors.primary[400],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  nextBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.background.default,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 12,
  },
  actionCard: {
    width: "47%",
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.text.primary,
  },
  paymentCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(245,158,11,0.1)",
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.2)",
    borderRadius: 20,
    padding: 16,
  },
  paymentIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(245,158,11,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  paymentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  paymentTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  paymentSubtitle: {
    fontSize: 13,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  payButton: {
    backgroundColor: Colors.status.warning,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  payButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.background.default,
  },
});

