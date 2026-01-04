import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

interface DashboardData {
  totalStudents: number;
  totalInstructors: number;
  totalClasses: number;
  totalRevenue: number;
  activeStudents: number;
  classesThisMonth: number;
}

export default function AdminDashboardScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [data, setData] = useState<DashboardData>({
    totalStudents: 0,
    totalInstructors: 0,
    totalClasses: 0,
    totalRevenue: 0,
    activeStudents: 0,
    classesThisMonth: 0,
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

      const response = await fetch(`${API_URL}/dashboard/admin`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const result = await response.json();
        setData({
          totalStudents: result.totalStudents || 0,
          totalInstructors: result.totalInstructors || 0,
          totalClasses: result.totalClasses || 0,
          totalRevenue: result.totalRevenue || 0,
          activeStudents: result.activeStudents || 0,
          classesThisMonth: result.classesThisMonth || 0,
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
          <ActivityIndicator size="large" color="#F59E0B" />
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
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#F59E0B" />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting},</Text>
            <Text style={styles.name}>{user?.firstName || "Admin"} 👋</Text>
          </View>
          <Pressable style={styles.notificationBtn}>
            <Ionicons name="notifications-outline" size={24} color={Colors.text.primary} />
          </Pressable>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: "rgba(59, 130, 246, 0.15)" }]}>
            <Ionicons name="people" size={28} color="#3B82F6" />
            <Text style={styles.statValue}>{data.totalStudents}</Text>
            <Text style={styles.statLabel}>Students</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "rgba(168, 85, 247, 0.15)" }]}>
            <Ionicons name="school" size={28} color="#A855F7" />
            <Text style={styles.statValue}>{data.totalInstructors}</Text>
            <Text style={styles.statLabel}>Instructors</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "rgba(34, 197, 94, 0.15)" }]}>
            <Ionicons name="book" size={28} color="#22C55E" />
            <Text style={styles.statValue}>{data.totalClasses}</Text>
            <Text style={styles.statLabel}>Classes</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "rgba(245, 158, 11, 0.15)" }]}>
            <Ionicons name="cash" size={28} color="#F59E0B" />
            <Text style={styles.statValue}>₹{(data.totalRevenue / 1000).toFixed(0)}K</Text>
            <Text style={styles.statLabel}>Revenue</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <Pressable style={styles.actionCard} onPress={() => router.push("/(admin-tabs)/students")}>
              <View style={[styles.actionIcon, { backgroundColor: "rgba(59, 130, 246, 0.15)" }]}>
                <Ionicons name="person-add" size={24} color="#3B82F6" />
              </View>
              <Text style={styles.actionText}>Add Student</Text>
            </Pressable>
            <Pressable style={styles.actionCard} onPress={() => router.push("/(admin-tabs)/classes")}>
              <View style={[styles.actionIcon, { backgroundColor: "rgba(168, 85, 247, 0.15)" }]}>
                <Ionicons name="add-circle" size={24} color="#A855F7" />
              </View>
              <Text style={styles.actionText}>New Class</Text>
            </Pressable>
            <Pressable style={styles.actionCard} onPress={() => router.push("/(admin-tabs)/instructors")}>
              <View style={[styles.actionIcon, { backgroundColor: "rgba(34, 197, 94, 0.15)" }]}>
                <Ionicons name="person-add" size={24} color="#22C55E" />
              </View>
              <Text style={styles.actionText}>Add Instructor</Text>
            </Pressable>
            <Pressable style={styles.actionCard}>
              <View style={[styles.actionIcon, { backgroundColor: "rgba(245, 158, 11, 0.15)" }]}>
                <Ionicons name="document-text" size={24} color="#F59E0B" />
              </View>
              <Text style={styles.actionText}>Reports</Text>
            </Pressable>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.overviewCard}>
            <View style={styles.overviewRow}>
              <View style={styles.overviewItem}>
                <Text style={styles.overviewValue}>{data.activeStudents}</Text>
                <Text style={styles.overviewLabel}>Active Students</Text>
              </View>
              <View style={styles.overviewDivider} />
              <View style={styles.overviewItem}>
                <Text style={styles.overviewValue}>{data.classesThisMonth}</Text>
                <Text style={styles.overviewLabel}>Classes This Month</Text>
              </View>
            </View>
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
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: "47%",
    padding: 20,
    borderRadius: 16,
    gap: 8,
  },
  statValue: {
    color: Colors.text.primary,
    fontSize: 28,
    fontWeight: "700",
  },
  statLabel: {
    color: Colors.text.muted,
    fontSize: 13,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  actionCard: {
    width: "47%",
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 12,
  },
  actionIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  actionText: {
    color: Colors.text.primary,
    fontSize: 14,
    fontWeight: "500",
  },
  overviewCard: {
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 20,
  },
  overviewRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  overviewItem: {
    flex: 1,
    alignItems: "center",
  },
  overviewValue: {
    color: Colors.text.primary,
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 4,
  },
  overviewLabel: {
    color: Colors.text.muted,
    fontSize: 12,
    textAlign: "center",
  },
  overviewDivider: {
    width: 1,
    height: 50,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginHorizontal: 16,
  },
});

