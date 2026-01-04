import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator, TextInput, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

interface Student {
  id: number;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  batchName: string;
}

export default function StudentsScreen() {
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [students, setStudents] = useState<Student[]>([]);

  const fetchStudents = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      // Get instructor's batches first
      const dashboardRes = await fetch(`${API_URL}/dashboard/instructor`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (dashboardRes.ok) {
        const dashboardData = await dashboardRes.json();
        const batches = dashboardData.batches || [];

        // Fetch students for each batch
        const allStudents: Student[] = [];
        for (const batch of batches) {
          const studentsRes = await fetch(`${API_URL}/batches/${batch.id}/students`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (studentsRes.ok) {
            const studentsData = await studentsRes.json();
            (studentsData.students || []).forEach((s: any) => {
              // Avoid duplicates
              if (!allStudents.find((existing) => existing.id === s.id)) {
                allStudents.push({
                  ...s,
                  batchName: batch.class?.name || batch.name,
                });
              }
            });
          }
        }
        setStudents(allStudents);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchStudents();
    }, [])
  );

  const filteredStudents = students.filter((s) => {
    const fullName = `${s.user?.firstName} ${s.user?.lastName}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase());
  });

  const callStudent = (phone: string) => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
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
          <Text style={styles.title}>My Students</Text>
          <Text style={styles.subtitle}>{students.length} total students</Text>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={Colors.text.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search students..."
            placeholderTextColor={Colors.text.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <Pressable onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color={Colors.text.muted} />
            </Pressable>
          ) : null}
        </View>

        {/* Students List */}
        {filteredStudents.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="people-outline" size={48} color={Colors.text.muted} />
            <Text style={styles.emptyTitle}>
              {students.length === 0 ? "No Students Yet" : "No Results"}
            </Text>
            <Text style={styles.emptyText}>
              {students.length === 0
                ? "Students will appear here once enrolled in your classes"
                : "Try a different search term"}
            </Text>
          </View>
        ) : (
          filteredStudents.map((student) => (
            <View key={student.id} style={styles.studentCard}>
              <View style={styles.studentAvatar}>
                <Text style={styles.studentInitial}>
                  {student.user?.firstName?.[0] || "S"}
                </Text>
              </View>
              <View style={styles.studentInfo}>
                <Text style={styles.studentName}>
                  {student.user?.firstName} {student.user?.lastName}
                </Text>
                <Text style={styles.studentClass}>{student.batchName}</Text>
              </View>
              <View style={styles.studentActions}>
                {student.user?.phone && (
                  <Pressable
                    style={styles.actionBtn}
                    onPress={() => callStudent(student.user.phone)}
                  >
                    <Ionicons name="call" size={18} color="#22C55E" />
                  </Pressable>
                )}
              </View>
            </View>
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
    marginBottom: 20,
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
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.card,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    color: Colors.text.primary,
    fontSize: 16,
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
  studentCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    gap: 12,
  },
  studentAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(168, 85, 247, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  studentInitial: {
    color: "#A855F7",
    fontSize: 18,
    fontWeight: "600",
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  studentClass: {
    color: Colors.text.muted,
    fontSize: 13,
  },
  studentActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(34, 197, 94, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
});

