import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

interface Batch {
  id: number;
  name: string;
  class: { name: string };
  _count: { enrollments: number };
}

interface Student {
  id: number;
  user: { firstName: string; lastName: string };
  status: "PRESENT" | "ABSENT" | "LATE" | null;
}

export default function AttendanceScreen() {
  const [loading, setLoading] = useState(true);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [saving, setSaving] = useState(false);
  const [attendance, setAttendance] = useState<Record<number, string>>({});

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
    }
  };

  const fetchStudents = async (batchId: number) => {
    setLoadingStudents(true);
    try {
      const token = await AsyncStorage.getItem("token");
      const response = await fetch(`${API_URL}/batches/${batchId}/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setStudents(data.students || []);
        // Initialize attendance state
        const initialAttendance: Record<number, string> = {};
        (data.students || []).forEach((s: Student) => {
          initialAttendance[s.id] = "";
        });
        setAttendance(initialAttendance);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoadingStudents(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchBatches();
    }, [])
  );

  const selectBatch = (batch: Batch) => {
    setSelectedBatch(batch);
    fetchStudents(batch.id);
  };

  const markAttendance = (studentId: number, status: string) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === status ? "" : status,
    }));
  };

  const submitAttendance = async () => {
    if (!selectedBatch) return;

    const unmarked = students.filter((s) => !attendance[s.id]);
    if (unmarked.length > 0) {
      Alert.alert("Incomplete", `Please mark attendance for all ${students.length} students`);
      return;
    }

    setSaving(true);
    try {
      const token = await AsyncStorage.getItem("token");
      const today = new Date().toISOString().split("T")[0];

      const response = await fetch(`${API_URL}/attendance/mark`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          batchId: selectedBatch.id,
          date: today,
          attendance: Object.entries(attendance).map(([studentId, status]) => ({
            studentId: parseInt(studentId),
            status,
          })),
        }),
      });

      if (response.ok) {
        Alert.alert("Success", "Attendance has been saved!");
        setSelectedBatch(null);
        setStudents([]);
        setAttendance({});
      } else {
        Alert.alert("Error", "Failed to save attendance");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to save attendance");
    } finally {
      setSaving(false);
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
      >
        {/* Header */}
        <View style={styles.header}>
          {selectedBatch ? (
            <Pressable onPress={() => setSelectedBatch(null)} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
            </Pressable>
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>
              {selectedBatch ? selectedBatch.class?.name || selectedBatch.name : "Mark Attendance"}
            </Text>
            <Text style={styles.subtitle}>
              {selectedBatch
                ? `${new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}`
                : "Select a class to mark attendance"}
            </Text>
          </View>
        </View>

        {/* Batch Selection or Student List */}
        {!selectedBatch ? (
          <>
            {batches.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="albums-outline" size={48} color={Colors.text.muted} />
                <Text style={styles.emptyTitle}>No Classes Available</Text>
                <Text style={styles.emptyText}>You don&apos;t have any classes assigned yet</Text>
              </View>
            ) : (
              batches.map((batch) => (
                <Pressable key={batch.id} style={styles.batchCard} onPress={() => selectBatch(batch)}>
                  <View style={styles.batchIcon}>
                    <Ionicons name="people" size={24} color="#A855F7" />
                  </View>
                  <View style={styles.batchInfo}>
                    <Text style={styles.batchName}>{batch.class?.name || batch.name}</Text>
                    <Text style={styles.batchCount}>{batch._count?.enrollments || 0} students</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={Colors.text.muted} />
                </Pressable>
              ))
            )}
          </>
        ) : loadingStudents ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#A855F7" />
            <Text style={styles.loadingText}>Loading students...</Text>
          </View>
        ) : students.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="people-outline" size={48} color={Colors.text.muted} />
            <Text style={styles.emptyTitle}>No Students Enrolled</Text>
            <Text style={styles.emptyText}>This class doesn&apos;t have any students yet</Text>
          </View>
        ) : (
          <>
            {/* Student List */}
            {students.map((student) => (
              <View key={student.id} style={styles.studentCard}>
                <View style={styles.studentInfo}>
                  <View style={styles.studentAvatar}>
                    <Text style={styles.studentInitial}>
                      {student.user?.firstName?.[0] || "S"}
                    </Text>
                  </View>
                  <Text style={styles.studentName}>
                    {student.user?.firstName} {student.user?.lastName}
                  </Text>
                </View>
                <View style={styles.attendanceButtons}>
                  <Pressable
                    style={[
                      styles.statusBtn,
                      attendance[student.id] === "PRESENT" && styles.statusBtnPresent,
                    ]}
                    onPress={() => markAttendance(student.id, "PRESENT")}
                  >
                    <Ionicons
                      name="checkmark"
                      size={18}
                      color={attendance[student.id] === "PRESENT" ? "#fff" : "#22C55E"}
                    />
                  </Pressable>
                  <Pressable
                    style={[
                      styles.statusBtn,
                      attendance[student.id] === "LATE" && styles.statusBtnLate,
                    ]}
                    onPress={() => markAttendance(student.id, "LATE")}
                  >
                    <Ionicons
                      name="time"
                      size={18}
                      color={attendance[student.id] === "LATE" ? "#fff" : "#F59E0B"}
                    />
                  </Pressable>
                  <Pressable
                    style={[
                      styles.statusBtn,
                      attendance[student.id] === "ABSENT" && styles.statusBtnAbsent,
                    ]}
                    onPress={() => markAttendance(student.id, "ABSENT")}
                  >
                    <Ionicons
                      name="close"
                      size={18}
                      color={attendance[student.id] === "ABSENT" ? "#fff" : "#EF4444"}
                    />
                  </Pressable>
                </View>
              </View>
            ))}

            {/* Submit Button */}
            <Pressable
              style={[styles.submitBtn, saving && styles.submitBtnDisabled]}
              onPress={submitAttendance}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark-done" size={20} color="#fff" />
                  <Text style={styles.submitBtnText}>Save Attendance</Text>
                </>
              )}
            </Pressable>
          </>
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
    paddingVertical: 48,
    gap: 12,
  },
  loadingText: {
    color: Colors.text.muted,
    fontSize: 14,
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
    alignItems: "center",
    marginBottom: 24,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.background.card,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    color: Colors.text.primary,
    fontSize: 24,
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
    width: 48,
    height: 48,
    borderRadius: 14,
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
  batchCount: {
    color: Colors.text.muted,
    fontSize: 13,
  },
  studentCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  studentInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  studentAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(168, 85, 247, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  studentInitial: {
    color: "#A855F7",
    fontSize: 16,
    fontWeight: "600",
  },
  studentName: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: "500",
  },
  attendanceButtons: {
    flexDirection: "row",
    gap: 8,
  },
  statusBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.background.light,
    justifyContent: "center",
    alignItems: "center",
  },
  statusBtnPresent: {
    backgroundColor: "#22C55E",
  },
  statusBtnLate: {
    backgroundColor: "#F59E0B",
  },
  statusBtnAbsent: {
    backgroundColor: "#EF4444",
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#A855F7",
    borderRadius: 16,
    padding: 18,
    marginTop: 12,
    gap: 8,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});

