import { View, Text, StyleSheet, ScrollView, SafeAreaView, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface AttendanceRecord {
  id: number;
  date: string;
  class: string;
  time: string;
  status: string;
  instructor: string;
}

const getStatusStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case "present":
      return { bg: "rgba(34, 197, 94, 0.15)", color: Colors.status.success, icon: "checkmark-circle" };
    case "absent":
      return { bg: "rgba(239, 68, 68, 0.15)", color: Colors.status.error, icon: "close-circle" };
    case "late":
      return { bg: "rgba(245, 158, 11, 0.15)", color: Colors.status.warning, icon: "time" };
    default:
      return { bg: "rgba(255,255,255,0.1)", color: Colors.text.muted, icon: "help-circle" };
  }
};

export default function AttendanceScreen() {
  const [loading, setLoading] = useState(true);
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceRecord[]>([]);
  const [stats, setStats] = useState({ present: 0, absent: 0, late: 0, total: 0, percent: 0 });

  useFocusEffect(
    useCallback(() => {
      const fetchAttendance = async () => {
        try {
          const token = await AsyncStorage.getItem("token");
          if (!token) {
            setLoading(false);
            return;
          }

          // Fetch attendance history
          const response = await fetch("http://localhost:5000/api/students/me/attendance-history", {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (response.ok) {
            const data = await response.json();
            const history = (data.history || []).map((record: any, index: number) => ({
              id: record.id || index,
              date: new Date(record.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
              class: record.batch?.class?.name || "Dance Class",
              time: record.batch?.startTime || "",
              status: record.status.toLowerCase(),
              instructor: record.batch?.instructor?.user?.firstName || "Instructor",
            }));
            setAttendanceHistory(history);

            // Calculate stats
            const present = history.filter((a: AttendanceRecord) => a.status === "present").length;
            const absent = history.filter((a: AttendanceRecord) => a.status === "absent").length;
            const late = history.filter((a: AttendanceRecord) => a.status === "late").length;
            const total = history.length;
            const percent = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
            setStats({ present, absent, late, total, percent });
          }
        } catch (error) {
          console.error("Error fetching attendance:", error);
        } finally {
          setLoading(false);
        }
      };

      fetchAttendance();
    }, [])
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary[400]} />
          <Text style={styles.loadingText}>Loading attendance...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Attendance</Text>
        <Text style={styles.subtitle}>Track your class attendance</Text>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Stats Summary */}
        <View style={styles.statsContainer}>
          <View style={styles.mainStat}>
            <Text style={styles.mainStatValue}>{stats.percent}%</Text>
            <Text style={styles.mainStatLabel}>Overall Attendance</Text>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <View style={[styles.statDot, { backgroundColor: Colors.status.success }]} />
              <Text style={styles.statCount}>{stats.present}</Text>
              <Text style={styles.statLabel}>Present</Text>
            </View>
            <View style={styles.statItem}>
              <View style={[styles.statDot, { backgroundColor: Colors.status.warning }]} />
              <Text style={styles.statCount}>{stats.late}</Text>
              <Text style={styles.statLabel}>Late</Text>
            </View>
            <View style={styles.statItem}>
              <View style={[styles.statDot, { backgroundColor: Colors.status.error }]} />
              <Text style={styles.statCount}>{stats.absent}</Text>
              <Text style={styles.statLabel}>Absent</Text>
            </View>
          </View>
        </View>

        {/* Attendance History */}
        <Text style={styles.sectionTitle}>Recent History</Text>
        {attendanceHistory.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color={Colors.text.muted} />
            <Text style={styles.emptyStateText}>No attendance records yet</Text>
          </View>
        ) : (
          <View style={styles.historyContainer}>
            {attendanceHistory.map((record) => {
              const statusStyle = getStatusStyle(record.status);
              return (
                <View key={record.id} style={styles.historyCard}>
                  <View style={[styles.statusIndicator, { backgroundColor: statusStyle.bg }]}>
                    <Ionicons name={statusStyle.icon as any} size={20} color={statusStyle.color} />
                  </View>
                  <View style={styles.recordInfo}>
                    <Text style={styles.recordClass}>{record.class}</Text>
                    <Text style={styles.recordDetails}>
                      {record.date} • {record.time}
                    </Text>
                    <Text style={styles.recordInstructor}>with {record.instructor}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                    <Text style={[styles.statusText, { color: statusStyle.color }]}>
                      {record.status}
                    </Text>
                  </View>
                </View>
              );
            })}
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
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  statsContainer: {
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
  },
  mainStat: {
    alignItems: "center",
    marginBottom: 20,
  },
  mainStatValue: {
    fontSize: 48,
    fontWeight: "bold",
    color: Colors.primary[400],
  },
  mainStatLabel: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  statCount: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.text.primary,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text.primary,
    marginBottom: 16,
  },
  historyContainer: {
    gap: 12,
  },
  historyCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 16,
  },
  statusIndicator: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  recordInfo: {
    flex: 1,
  },
  recordClass: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  recordDetails: {
    fontSize: 13,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  recordInstructor: {
    fontSize: 12,
    color: Colors.text.muted,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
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
