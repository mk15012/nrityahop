import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

interface DashboardData {
  totalBatches: number;
  totalStudents: number;
  todayClasses: any[];
  batches: any[];
}

export default function InstructorDashboardScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    totalBatches: 0,
    totalStudents: 0,
    todayClasses: [],
    batches: [],
  });

  const fetchDashboard = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const userData = await AsyncStorage.getItem("user");
      
      if (userData) {
        setUser(JSON.parse(userData));
      }

      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/dashboard/instructor`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setDashboardData({
          totalBatches: data.totalBatches || data.batches?.length || 0,
          totalStudents: data.totalStudents || 0,
          todayClasses: data.todayClasses || [],
          batches: data.batches || [],
        });
      }
    } catch (error) {
      console.error("Error fetching dashboard:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDashboard();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  const today = new Date();
  const greeting = today.getHours() < 12 ? "Good Morning" : today.getHours() < 17 ? "Good Afternoon" : "Good Evening";

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#A855F7" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#A855F7" />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting},</Text>
            <Text style={styles.name}>{user?.firstName || "Instructor"} 👋</Text>
          </View>
          <Pressable style={styles.notificationBtn}>
            <Ionicons name="notifications-outline" size={24} color={Colors.text.primary} />
          </Pressable>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: "rgba(168, 85, 247, 0.15)" }]}>
            <Ionicons name="book" size={24} color="#A855F7" />
            <Text style={styles.statValue}>{dashboardData.totalBatches}</Text>
            <Text style={styles.statLabel}>My Classes</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "rgba(59, 130, 246, 0.15)" }]}>
            <Ionicons name="people" size={24} color="#3B82F6" />
            <Text style={styles.statValue}>{dashboardData.totalStudents}</Text>
            <Text style={styles.statLabel}>Students</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "rgba(34, 197, 94, 0.15)" }]}>
            <Ionicons name="today" size={24} color="#22C55E" />
            <Text style={styles.statValue}>{dashboardData.todayClasses.length}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
        </View>

        {/* Today's Classes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today&apos;s Classes</Text>
          {dashboardData.todayClasses.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="calendar-outline" size={40} color={Colors.text.muted} />
              <Text style={styles.emptyText}>No classes scheduled today</Text>
            </View>
          ) : (
            dashboardData.todayClasses.map((cls, index) => (
              <Pressable key={cls.id || index} style={styles.classCard}>
                <View style={styles.classTime}>
                  <Text style={styles.classTimeText}>{cls.startTime}</Text>
                  <Text style={styles.classTimeSub}>{cls.endTime}</Text>
                </View>
                <View style={styles.classInfo}>
                  <Text style={styles.className}>{cls.class?.name || cls.name}</Text>
                  <Text style={styles.classDetails}>
                    {cls._count?.enrollments || 0} students enrolled
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.text.muted} />
              </Pressable>
            ))
          )}
        </View>

        {/* My Batches */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Batches</Text>
            <Pressable onPress={() => router.push("/(instructor-tabs)/my-classes")}>
              <Text style={styles.seeAll}>View All</Text>
            </Pressable>
          </View>
          {dashboardData.batches.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="albums-outline" size={40} color={Colors.text.muted} />
              <Text style={styles.emptyText}>No batches assigned yet</Text>
            </View>
          ) : (
            dashboardData.batches.slice(0, 3).map((batch, index) => (
              <Pressable key={batch.id || index} style={styles.batchCard}>
                <View style={styles.batchIcon}>
                  <Ionicons name="musical-notes" size={20} color="#A855F7" />
                </View>
                <View style={styles.batchInfo}>
                  <Text style={styles.batchName}>{batch.class?.name || batch.name}</Text>
                  <Text style={styles.batchDetails}>
                    {batch._count?.enrollments || 0} students • {batch.startTime} - {batch.endTime}
                  </Text>
                </View>
              </Pressable>
            ))
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsRow}>
            <Pressable 
              style={styles.actionCard}
              onPress={() => router.push("/(instructor-tabs)/attendance")}
            >
              <View style={[styles.actionIcon, { backgroundColor: "rgba(34, 197, 94, 0.15)" }]}>
                <Ionicons name="checkmark-done" size={24} color="#22C55E" />
              </View>
              <Text style={styles.actionText}>Mark Attendance</Text>
            </Pressable>
            <Pressable 
              style={styles.actionCard}
              onPress={() => router.push("/(instructor-tabs)/students")}
            >
              <View style={[styles.actionIcon, { backgroundColor: "rgba(59, 130, 246, 0.15)" }]}>
                <Ionicons name="people" size={24} color="#3B82F6" />
              </View>
              <Text style={styles.actionText}>View Students</Text>
            </Pressable>
          </View>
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
  scrollView: {
    flex: 1,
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
    color: Colors.text.muted,
    fontSize: 14,
  },
  name: {
    color: Colors.text.primary,
    fontSize: 24,
    fontWeight: "700",
  },
  notificationBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.background.card,
    justifyContent: "center",
    alignItems: "center",
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    gap: 8,
  },
  statValue: {
    color: Colors.text.primary,
    fontSize: 28,
    fontWeight: "700",
  },
  statLabel: {
    color: Colors.text.muted,
    fontSize: 12,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  seeAll: {
    color: "#A855F7",
    fontSize: 14,
    fontWeight: "500",
  },
  emptyCard: {
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    gap: 12,
  },
  emptyText: {
    color: Colors.text.muted,
    fontSize: 14,
  },
  classCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    gap: 16,
  },
  classTime: {
    backgroundColor: "rgba(168, 85, 247, 0.15)",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    minWidth: 70,
  },
  classTimeText: {
    color: "#A855F7",
    fontSize: 16,
    fontWeight: "600",
  },
  classTimeSub: {
    color: Colors.text.muted,
    fontSize: 12,
  },
  classInfo: {
    flex: 1,
  },
  className: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  classDetails: {
    color: Colors.text.muted,
    fontSize: 13,
  },
  batchCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    gap: 12,
  },
  batchIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(168, 85, 247, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  batchInfo: {
    flex: 1,
  },
  batchName: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  batchDetails: {
    color: Colors.text.muted,
    fontSize: 13,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionCard: {
    flex: 1,
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 12,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  actionText: {
    color: Colors.text.primary,
    fontSize: 14,
    fontWeight: "500",
  },
});

