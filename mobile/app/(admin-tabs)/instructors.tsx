import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator, TextInput, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

interface Instructor {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specializations: string[];
  experience: number;
  classes: number;
  status: string;
}

export default function InstructorsScreen() {
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [instructors, setInstructors] = useState<Instructor[]>([]);

  const fetchInstructors = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/instructors`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        const formattedInstructors = (data.instructors || []).map((i: any) => ({
          id: i.id,
          firstName: i.user?.firstName || "",
          lastName: i.user?.lastName || "",
          email: i.user?.email || "",
          phone: i.user?.phone || "",
          specializations: i.specializations ? (typeof i.specializations === "string" ? JSON.parse(i.specializations) : i.specializations) : [],
          experience: i.experience || 0,
          classes: i._count?.batches || i.batches?.length || 0,
          status: i.user?.status || "ACTIVE",
        }));
        setInstructors(formattedInstructors);
      }
    } catch (error) {
      console.error("Error fetching instructors:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchInstructors();
    }, [])
  );

  const filteredInstructors = instructors.filter((i) => {
    const fullName = `${i.firstName} ${i.lastName}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase());
  });

  const handleDelete = async (id: number) => {
    Alert.alert("Delete Instructor", "Are you sure you want to delete this instructor?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem("token");
            const response = await fetch(`${API_URL}/instructors/${id}`, {
              method: "DELETE",
              headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
              Alert.alert("Success", "Instructor deleted successfully");
              fetchInstructors();
            } else {
              Alert.alert("Error", "Failed to delete instructor");
            }
          } catch (error) {
            Alert.alert("Error", "Failed to delete instructor");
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
            <Text style={styles.title}>Instructors</Text>
            <Text style={styles.subtitle}>{instructors.length} instructors</Text>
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
            placeholder="Search instructors..."
            placeholderTextColor={Colors.text.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Instructors List */}
        {filteredInstructors.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="school-outline" size={48} color={Colors.text.muted} />
            <Text style={styles.emptyTitle}>No Instructors Found</Text>
            <Text style={styles.emptyText}>
              {instructors.length === 0 ? "Add your first instructor to get started" : "Try a different search term"}
            </Text>
          </View>
        ) : (
          filteredInstructors.map((instructor) => (
            <View key={instructor.id} style={styles.instructorCard}>
              <View style={styles.instructorHeader}>
                <View style={styles.instructorAvatar}>
                  <Text style={styles.avatarText}>{instructor.firstName[0] || "I"}</Text>
                </View>
                <View style={styles.instructorInfo}>
                  <Text style={styles.instructorName}>{instructor.firstName} {instructor.lastName}</Text>
                  <Text style={styles.instructorEmail}>{instructor.email}</Text>
                </View>
              </View>

              {/* Specializations */}
              {instructor.specializations.length > 0 && (
                <View style={styles.specContainer}>
                  {instructor.specializations.slice(0, 3).map((spec, index) => (
                    <View key={index} style={styles.specTag}>
                      <Text style={styles.specText}>{spec}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Stats */}
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Ionicons name="time-outline" size={14} color={Colors.text.muted} />
                  <Text style={styles.statText}>{instructor.experience} yrs exp</Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="book-outline" size={14} color={Colors.text.muted} />
                  <Text style={styles.statText}>{instructor.classes} classes</Text>
                </View>
              </View>

              {/* Actions */}
              <View style={styles.instructorActions}>
                <Pressable style={styles.actionBtn}>
                  <Ionicons name="create-outline" size={18} color="#3B82F6" />
                </Pressable>
                <Pressable style={styles.actionBtnDanger} onPress={() => handleDelete(instructor.id)}>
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
  instructorCard: {
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  instructorHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  instructorAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(168, 85, 247, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#A855F7",
    fontSize: 20,
    fontWeight: "600",
  },
  instructorInfo: {
    flex: 1,
    marginLeft: 12,
  },
  instructorName: {
    color: Colors.text.primary,
    fontSize: 17,
    fontWeight: "600",
  },
  instructorEmail: {
    color: Colors.text.muted,
    fontSize: 13,
    marginTop: 2,
  },
  specContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  specTag: {
    backgroundColor: "rgba(168, 85, 247, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  specText: {
    color: "#A855F7",
    fontSize: 12,
    fontWeight: "500",
  },
  statsRow: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 12,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statText: {
    color: Colors.text.muted,
    fontSize: 13,
  },
  instructorActions: {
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

