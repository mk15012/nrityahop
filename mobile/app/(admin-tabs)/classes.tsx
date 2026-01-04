import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator, TextInput, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

interface ClassItem {
  id: number;
  name: string;
  className: string;
  instructor: string;
  students: number;
  schedule: string;
  isActive: boolean;
}

export default function ClassesScreen() {
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [classes, setClasses] = useState<ClassItem[]>([]);

  const fetchClasses = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/batches`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        const formattedClasses = (data.batches || []).map((batch: any) => {
          const daysArray = typeof batch.days === "string" ? JSON.parse(batch.days) : batch.days;
          const scheduleStr = Array.isArray(daysArray)
            ? `${daysArray.map((d: string) => d.slice(0, 3)).join(", ")} • ${batch.startTime}`
            : "TBD";

          return {
            id: batch.id,
            name: batch.name,
            className: batch.class?.name || batch.name,
            instructor: batch.instructor?.user?.firstName || "TBD",
            students: batch._count?.enrollments || 0,
            schedule: scheduleStr,
            isActive: batch.isActive,
          };
        });
        setClasses(formattedClasses);
      }
    } catch (error) {
      console.error("Error fetching classes:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchClasses();
    }, [])
  );

  const filteredClasses = classes.filter((c) =>
    c.className.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (id: number) => {
    Alert.alert("Delete Class", "Are you sure you want to delete this class?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem("token");
            const response = await fetch(`${API_URL}/batches/${id}`, {
              method: "DELETE",
              headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
              Alert.alert("Success", "Class deleted successfully");
              fetchClasses();
            } else {
              Alert.alert("Error", "Failed to delete class");
            }
          } catch (error) {
            Alert.alert("Error", "Failed to delete class");
          }
        },
      },
    ]);
  };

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
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Classes</Text>
            <Text style={styles.subtitle}>{classes.length} total classes</Text>
          </View>
          <Pressable style={styles.addBtn}>
            <Ionicons name="add" size={24} color="#fff" />
          </Pressable>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={Colors.text.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search classes..."
            placeholderTextColor={Colors.text.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Classes List */}
        {filteredClasses.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="book-outline" size={48} color={Colors.text.muted} />
            <Text style={styles.emptyTitle}>No Classes Found</Text>
            <Text style={styles.emptyText}>
              {classes.length === 0 ? "Add your first class to get started" : "Try a different search term"}
            </Text>
          </View>
        ) : (
          filteredClasses.map((cls) => (
            <View key={cls.id} style={styles.classCard}>
              <View style={styles.classHeader}>
                <View style={styles.classIcon}>
                  <Ionicons name="musical-notes" size={20} color="#F59E0B" />
                </View>
                <View style={styles.classInfo}>
                  <Text style={styles.className}>{cls.className}</Text>
                  <Text style={styles.classInstructor}>By {cls.instructor}</Text>
                </View>
                <View style={[styles.statusBadge, !cls.isActive && styles.statusBadgeInactive]}>
                  <Text style={[styles.statusText, !cls.isActive && styles.statusTextInactive]}>
                    {cls.isActive ? "Active" : "Inactive"}
                  </Text>
                </View>
              </View>
              <View style={styles.classDetails}>
                <View style={styles.detailItem}>
                  <Ionicons name="people-outline" size={16} color={Colors.text.muted} />
                  <Text style={styles.detailText}>{cls.students} students</Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="time-outline" size={16} color={Colors.text.muted} />
                  <Text style={styles.detailText}>{cls.schedule}</Text>
                </View>
              </View>
              <View style={styles.classActions}>
                <Pressable style={styles.actionBtn}>
                  <Ionicons name="create-outline" size={18} color="#3B82F6" />
                </Pressable>
                <Pressable style={styles.actionBtnDanger} onPress={() => handleDelete(cls.id)}>
                  <Ionicons name="trash-outline" size={18} color="#EF4444" />
                </Pressable>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    color: Colors.text.primary,
    fontSize: 28,
    fontWeight: "700",
  },
  subtitle: {
    color: Colors.text.muted,
    fontSize: 14,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#F59E0B",
    justifyContent: "center",
    alignItems: "center",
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
  classCard: {
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  classHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  classIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(245, 158, 11, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  classInfo: {
    flex: 1,
    marginLeft: 12,
  },
  className: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: "600",
  },
  classInstructor: {
    color: Colors.text.muted,
    fontSize: 13,
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: "rgba(34, 197, 94, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeInactive: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
  },
  statusText: {
    color: "#22C55E",
    fontSize: 12,
    fontWeight: "500",
  },
  statusTextInactive: {
    color: "#EF4444",
  },
  classDetails: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailText: {
    color: Colors.text.muted,
    fontSize: 13,
  },
  classActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(59, 130, 246, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  actionBtnDanger: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
});

