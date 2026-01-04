import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

interface Batch {
  id: number;
  name: string;
  class: { name: string; level: string };
  days: string;
  startTime: string;
  endTime: string;
  _count: { enrollments: number };
}

export default function MyClassesScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [batches, setBatches] = useState<Batch[]>([]);

  const fetchBatches = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/dashboard/instructor`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setBatches(data.batches || []);
      }
    } catch (error) {
      console.error("Error fetching batches:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchBatches();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchBatches();
  };

  const formatDays = (days: string) => {
    try {
      const daysArray = typeof days === "string" ? JSON.parse(days) : days;
      if (Array.isArray(daysArray)) {
        return daysArray.map((d: string) => d.slice(0, 3)).join(", ");
      }
      return days;
    } catch {
      return days;
    }
  };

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
          <Text style={styles.title}>My Classes</Text>
          <Text style={styles.subtitle}>{batches.length} active classes</Text>
        </View>

        {/* Classes List */}
        {batches.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="albums-outline" size={48} color={Colors.text.muted} />
            <Text style={styles.emptyTitle}>No Classes Assigned</Text>
            <Text style={styles.emptyText}>Classes will appear here once assigned by admin</Text>
          </View>
        ) : (
          batches.map((batch) => (
            <Pressable key={batch.id} style={styles.classCard}>
              <View style={styles.classHeader}>
                <View style={styles.classIcon}>
                  <Ionicons name="musical-notes" size={24} color="#A855F7" />
                </View>
                <View style={styles.classInfo}>
                  <Text style={styles.className}>{batch.class?.name || batch.name}</Text>
                  <Text style={styles.classLevel}>{batch.class?.level || "All Levels"}</Text>
                </View>
                <View style={styles.studentBadge}>
                  <Text style={styles.studentCount}>{batch._count?.enrollments || 0}</Text>
                  <Text style={styles.studentLabel}>students</Text>
                </View>
              </View>
              
              <View style={styles.classDetails}>
                <View style={styles.detailItem}>
                  <Ionicons name="calendar-outline" size={16} color={Colors.text.muted} />
                  <Text style={styles.detailText}>{formatDays(batch.days)}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="time-outline" size={16} color={Colors.text.muted} />
                  <Text style={styles.detailText}>{batch.startTime} - {batch.endTime}</Text>
                </View>
              </View>
            </Pressable>
          ))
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    color: Colors.text.primary,
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    color: Colors.text.muted,
    fontSize: 14,
  },
  emptyCard: {
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    padding: 48,
    alignItems: "center",
    gap: 12,
  },
  emptyTitle: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: "600",
  },
  emptyText: {
    color: Colors.text.muted,
    fontSize: 14,
    textAlign: "center",
  },
  classCard: {
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  classHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  classIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "rgba(168, 85, 247, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  classInfo: {
    flex: 1,
    marginLeft: 16,
  },
  className: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
  },
  classLevel: {
    color: "#A855F7",
    fontSize: 13,
    fontWeight: "500",
  },
  studentBadge: {
    backgroundColor: "rgba(59, 130, 246, 0.15)",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  studentCount: {
    color: "#3B82F6",
    fontSize: 20,
    fontWeight: "700",
  },
  studentLabel: {
    color: "#3B82F6",
    fontSize: 10,
  },
  classDetails: {
    flexDirection: "row",
    gap: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    color: Colors.text.muted,
    fontSize: 14,
  },
});

