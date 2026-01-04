import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, TextInput, Alert, Platform, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

interface ClassItem {
  id: number;
  name: string;
  category: string;
  instructor: string;
  level: string;
  schedule: string;
  fee: number;
  enrolled: boolean;
}

export default function ExploreScreen() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [enrollingId, setEnrollingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);

  const formatSchedule = (days: string | string[], startTime: string) => {
    try {
      const dayArray = typeof days === "string" ? JSON.parse(days) : days;
      const dayAbbrevs = (dayArray || []).map((d: string) => d.slice(0, 3)).join(", ");
      return `${dayAbbrevs} • ${startTime || "TBA"}`;
    } catch {
      return "Schedule TBA";
    }
  };

  useFocusEffect(
    useCallback(() => {
      const fetchClasses = async () => {
        try {
          const token = await AsyncStorage.getItem("token");
          if (!token) {
            setLoading(false);
            return;
          }

          // Fetch all batches/classes
          const response = await fetch("http://localhost:5000/api/batches", {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (response.ok) {
            const data = await response.json();
            const batches = data.batches || [];

            // Get user's enrollments
            const enrollResponse = await fetch("http://localhost:5000/api/students/me/enrollments", {
              headers: { Authorization: `Bearer ${token}` },
            });
            let enrolledBatchIds: number[] = [];
            if (enrollResponse.ok) {
              const enrollData = await enrollResponse.json();
              enrolledBatchIds = (enrollData.enrollments || []).map((e: any) => e.batchId);
            }

            // Transform batches to class items
            const classItems: ClassItem[] = batches.map((batch: any) => ({
              id: batch.id,
              name: batch.class?.danceStyle?.name || batch.class?.name || "Unknown",
              category: batch.class?.danceStyle?.category || "General",
              instructor: batch.instructor?.user ? 
                `${batch.instructor.user.firstName} ${batch.instructor.user.lastName}` : "TBA",
              level: batch.level || "All Levels",
              schedule: formatSchedule(batch.days, batch.startTime),
              fee: batch.fee || 2000,
              enrolled: enrolledBatchIds.includes(batch.id),
            }));

            setClasses(classItems);

            // Extract unique categories
            const uniqueCategories = ["All", ...new Set(classItems.map(c => c.category))];
            setCategories(uniqueCategories);
          }
        } catch (error) {
          console.error("Error fetching classes:", error);
        } finally {
          setLoading(false);
        }
      };

      fetchClasses();
    }, [])
  );

  const filteredClasses = classes.filter((cls) => {
    const matchesSearch = cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cls.instructor.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || cls.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleEnroll = async (classItem: ClassItem) => {
    const confirmEnroll = async () => {
      setEnrollingId(classItem.id);
      try {
        const token = await AsyncStorage.getItem("token");
        const response = await fetch("http://localhost:5000/api/enrollments", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ batchId: classItem.id }),
        });

        if (response.ok) {
          setClasses(prev => prev.map(c => 
            c.id === classItem.id ? { ...c, enrolled: true } : c
          ));
          if (Platform.OS === "web") {
            window.alert(`Successfully enrolled in ${classItem.name}!`);
          } else {
            Alert.alert("Success! 🎉", `You are now enrolled in ${classItem.name}. Check your classes to see the schedule.`);
          }
        } else {
          const errorData = await response.json();
          if (Platform.OS === "web") {
            window.alert(`Enrollment failed: ${errorData.error || "Please try again."}`);
          } else {
            Alert.alert("Error", errorData.error || "Enrollment failed. Please try again.");
          }
        }
      } catch (error) {
        if (Platform.OS === "web") {
          window.alert("Enrollment failed. Please try again.");
        } else {
          Alert.alert("Error", "Enrollment failed. Please try again.");
        }
      } finally {
        setEnrollingId(null);
      }
    };

    if (Platform.OS === "web") {
      if (window.confirm(`Enroll in ${classItem.name}?\n\nMonthly fee: ₹${classItem.fee}\nSchedule: ${classItem.schedule}`)) {
        confirmEnroll();
      }
    } else {
      Alert.alert(
        `Enroll in ${classItem.name}?`,
        `Monthly fee: ₹${classItem.fee}\nSchedule: ${classItem.schedule}\nInstructor: ${classItem.instructor}`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Yes, Enroll Me!", onPress: confirmEnroll },
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Explore Classes</Text>
        <Text style={styles.subtitle}>Find your perfect dance style</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.text.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search classes or instructors..."
          placeholderTextColor={Colors.text.muted}
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
      </View>

      {/* Categories */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
      >
        {categories.map((cat) => (
          <Pressable
            key={cat}
            style={[
              styles.categoryButton,
              selectedCategory === cat && styles.categoryButtonActive
            ]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text style={[
              styles.categoryText,
              selectedCategory === cat && styles.categoryTextActive
            ]}>
              {cat}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Classes List */}
      <ScrollView 
        style={[styles.classesContainer, { flex: 1 }]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary[400]} />
            <Text style={styles.loadingText}>Loading classes...</Text>
          </View>
        ) : filteredClasses.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="search" size={48} color={Colors.text.muted} />
            <Text style={styles.emptyText}>No classes found</Text>
            <Text style={styles.emptySubtext}>Try adjusting your search or filters</Text>
          </View>
        ) : (
          filteredClasses.map((cls) => (
            <View key={cls.id} style={styles.classCard}>
              <View style={styles.classHeader}>
                <View style={styles.classInfo}>
                  <Text style={styles.className}>{cls.name}</Text>
                  <Text style={styles.classInstructor}>with {cls.instructor}</Text>
                </View>
                <View style={[styles.categoryTag, cls.enrolled && styles.enrolledTag]}>
                  <Text style={[styles.categoryTagText, cls.enrolled && styles.enrolledTagText]}>
                    {cls.enrolled ? "Enrolled" : cls.category}
                  </Text>
                </View>
              </View>

              <View style={styles.classDetails}>
                <View style={styles.detailRow}>
                  <Ionicons name="time-outline" size={16} color={Colors.text.muted} />
                  <Text style={styles.detailText}>{cls.schedule}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name="medal-outline" size={16} color={Colors.text.muted} />
                  <Text style={styles.detailText}>{cls.level}</Text>
                </View>
              </View>

              <View style={styles.classFooter}>
                <View>
                  <Text style={styles.feeAmount}>₹{cls.fee}</Text>
                  <Text style={styles.feeLabel}>/month</Text>
                </View>
                {cls.enrolled ? (
                  <View style={styles.enrolledButton}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.status.success} />
                    <Text style={styles.enrolledButtonText}>Enrolled</Text>
                  </View>
                ) : (
                  <Pressable 
                    style={styles.enrollButton}
                    onPress={() => handleEnroll(cls)}
                    disabled={enrollingId === cls.id}
                  >
                    {enrollingId === cls.id ? (
                      <ActivityIndicator size="small" color={Colors.background.default} />
                    ) : (
                      <>
                        <Text style={styles.enrollButtonText}>Enroll Now</Text>
                        <Ionicons name="arrow-forward" size={16} color={Colors.background.default} />
                      </>
                    )}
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
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginVertical: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.background.card,
    borderRadius: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text.primary,
  },
  categoriesContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryButtonActive: {
    backgroundColor: Colors.primary[400],
  },
  categoryText: {
    fontSize: 14,
    color: Colors.text.secondary,
    fontWeight: "500",
  },
  categoryTextActive: {
    color: Colors.background.default,
  },
  classesContainer: {
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    color: Colors.text.muted,
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 12,
    color: Colors.text.secondary,
    fontSize: 16,
    fontWeight: "500",
  },
  emptySubtext: {
    marginTop: 4,
    color: Colors.text.muted,
    fontSize: 14,
  },
  classCard: {
    backgroundColor: Colors.background.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  classHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  classInstructor: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  categoryTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: Colors.primary[400] + "20",
    borderRadius: 12,
  },
  categoryTagText: {
    fontSize: 12,
    color: Colors.primary[400],
    fontWeight: "500",
  },
  enrolledTag: {
    backgroundColor: Colors.status.success + "20",
  },
  enrolledTagText: {
    color: Colors.status.success,
  },
  classDetails: {
    gap: 8,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  classFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.background.light,
  },
  feeAmount: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.primary[400],
  },
  feeLabel: {
    fontSize: 12,
    color: Colors.text.muted,
  },
  enrollButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.primary[400],
    borderRadius: 12,
  },
  enrollButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.background.default,
  },
  enrolledButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.status.success + "20",
    borderRadius: 12,
  },
  enrolledButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.status.success,
  },
});
