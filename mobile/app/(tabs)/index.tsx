import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect, router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

interface UpcomingClass {
  id: number;
  name: string;
  time: string;
  instructor: string;
  isNext: boolean;
}

interface DashboardData {
  enrolledClasses: number;
  attendancePercent: number;
  duePayment: number;
  upcomingClasses: { time: string; name: string; instructor: string }[];
}

export default function HomeScreen() {
  const [userName, setUserName] = useState("Student");
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [upcomingClasses, setUpcomingClasses] = useState<UpcomingClass[]>([]);
  const [quickStats, setQuickStats] = useState([
    { label: "Attendance", value: "-", icon: "checkmark-circle", color: Colors.status.success },
    { label: "Classes", value: "-", icon: "calendar", color: Colors.status.info },
    { label: "Due", value: "-", icon: "card", color: Colors.status.warning },
  ]);
  const [loading, setLoading] = useState(true);
  const [nextClass, setNextClass] = useState<{ name: string; time: string; instructor: string } | null>(null);
  const [duePayment, setDuePayment] = useState(0);

  // Load data when screen is focused
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        try {
          const userData = await AsyncStorage.getItem("user");
          const token = await AsyncStorage.getItem("token");
          
          if (userData) {
            const user = JSON.parse(userData);
            setUserName(user.firstName || "Student");
          }

          if (token) {
            // Fetch notifications
            const notifResponse = await fetch("http://localhost:5000/api/notifications?limit=5", {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (notifResponse.ok) {
              const notifData = await notifResponse.json();
              setNotifications(notifData.notifications || []);
              setUnreadCount(notifData.unreadCount || 0);
            }

            // Fetch dashboard data
            const dashResponse = await fetch("http://localhost:5000/api/students/me/dashboard", {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (dashResponse.ok) {
              const dashData: DashboardData = await dashResponse.json();
              
              // Update stats
              setQuickStats([
                { label: "Attendance", value: `${dashData.attendancePercent}%`, icon: "checkmark-circle", color: Colors.status.success },
                { label: "Classes", value: String(dashData.enrolledClasses), icon: "calendar", color: Colors.status.info },
                { label: "Due", value: dashData.duePayment > 0 ? `₹${(dashData.duePayment / 1000).toFixed(0)}K` : "₹0", icon: "card", color: Colors.status.warning },
              ]);
              
              // Update due payment
              setDuePayment(dashData.duePayment || 0);

              // Update upcoming classes
              const classes = (dashData.upcomingClasses || []).map((cls, index) => ({
                id: index + 1,
                name: cls.name,
                time: cls.time,
                instructor: cls.instructor,
                isNext: index === 0,
              }));
              setUpcomingClasses(classes);

              // Set next class
              if (classes.length > 0) {
                setNextClass(classes[0]);
              }
            }
          }
        } catch (error) {
          console.error("Error loading data:", error);
        } finally {
          setLoading(false);
        }
      };
      
      loadData();
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{userName}! 👋</Text>
          </View>
          <Pressable 
            style={styles.notificationButton}
            onPress={() => setShowNotifications(!showNotifications)}
          >
            <Ionicons name="notifications-outline" size={24} color={Colors.text.primary} />
            {unreadCount > 0 && (
              <View style={styles.notificationBadge} />
            )}
          </Pressable>
        </View>

        {/* Notifications Dropdown */}
        {showNotifications && (
          <View style={styles.notificationsDropdown}>
            <View style={styles.notificationsHeader}>
              <Text style={styles.notificationsTitle}>Notifications</Text>
              <Pressable onPress={() => setShowNotifications(false)}>
                <Ionicons name="close" size={20} color={Colors.text.secondary} />
              </Pressable>
            </View>
            {notifications.length === 0 ? (
              <View style={styles.notificationItem}>
                <Text style={styles.notificationMessage}>No notifications</Text>
              </View>
            ) : (
              notifications.map((notification) => (
                <Pressable 
                  key={notification.id} 
                  style={[styles.notificationItem, !notification.read && styles.notificationUnread]}
                  onPress={() => setShowNotifications(false)}
                >
                  {!notification.read && <View style={styles.notificationDot} />}
                  <View style={styles.notificationContent}>
                    <Text style={styles.notificationMessage}>{notification.title}</Text>
                    <Text style={styles.notificationTime}>{notification.time}</Text>
                  </View>
                </Pressable>
              ))
            )}
          </View>
        )}

        {/* Next Class Card */}
        {nextClass ? (
          <View style={styles.nextClassCard}>
            <View style={styles.nextClassHeader}>
              <View style={styles.nextClassBadge}>
                <Text style={styles.nextClassBadgeText}>NEXT CLASS</Text>
              </View>
              <Text style={styles.nextClassTime}>Today, {nextClass.time}</Text>
            </View>
            <Text style={styles.nextClassName}>{nextClass.name}</Text>
            <Text style={styles.nextClassInstructor}>with {nextClass.instructor} • Studio A</Text>
            <Pressable 
              style={styles.nextClassButton}
              onPress={() => router.push("/classes")}
            >
              <Text style={styles.nextClassButtonText}>View Details</Text>
              <Ionicons name="arrow-forward" size={18} color={Colors.background.default} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.nextClassCard}>
            <View style={styles.nextClassHeader}>
              <View style={styles.nextClassBadge}>
                <Text style={styles.nextClassBadgeText}>NO CLASSES TODAY</Text>
              </View>
            </View>
            <Text style={styles.nextClassName}>Enjoy your day off!</Text>
            <Text style={styles.nextClassInstructor}>Check the schedule for upcoming classes</Text>
            <Pressable 
              style={styles.nextClassButton}
              onPress={() => router.push("/explore")}
            >
              <Text style={styles.nextClassButtonText}>Explore Classes</Text>
              <Ionicons name="arrow-forward" size={18} color={Colors.background.default} />
            </Pressable>
          </View>
        )}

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
            <Pressable onPress={() => router.push("/classes")}>
              <Text style={styles.seeAllText}>See All</Text>
            </Pressable>
          </View>

          {upcomingClasses.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={40} color={Colors.text.muted} />
              <Text style={styles.emptyStateText}>No classes scheduled for today</Text>
            </View>
          ) : (
            upcomingClasses.map((cls) => (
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
            ))
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {[
              { icon: "compass-outline", label: "Explore Classes", color: Colors.primary[400] },
              { icon: "calendar-outline", label: "Schedule", color: Colors.status.info },
              { icon: "card-outline", label: "Pay Fees", color: Colors.status.warning },
              { icon: "help-circle-outline", label: "Support", color: Colors.accent.gold },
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

        {/* Payment Reminder - Only show if there's a due payment */}
        {duePayment > 0 && (
          <View style={styles.paymentCard}>
            <View style={styles.paymentIcon}>
              <Ionicons name="alert-circle" size={24} color={Colors.status.warning} />
            </View>
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentTitle}>Payment Due</Text>
              <Text style={styles.paymentSubtitle}>₹{duePayment.toLocaleString()} due</Text>
            </View>
            <Pressable style={styles.payButton} onPress={() => router.push("/(tabs)/payments")}>
              <Text style={styles.payButtonText}>Pay Now</Text>
            </Pressable>
          </View>
        )}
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
    paddingBottom: 100,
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
  notificationsDropdown: {
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    overflow: "hidden",
  },
  notificationsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
  },
  notificationsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  notificationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  notificationUnread: {
    backgroundColor: "rgba(80,200,120,0.1)",
  },
  notificationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary[400],
    marginRight: 12,
    marginTop: 6,
  },
  notificationContent: {
    flex: 1,
  },
  notificationMessage: {
    fontSize: 14,
    color: Colors.text.primary,
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 12,
    color: Colors.text.secondary,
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
  emptyState: {
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyStateText: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 12,
    textAlign: "center",
  },
});

