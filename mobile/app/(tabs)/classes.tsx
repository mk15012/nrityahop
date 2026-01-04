import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect, useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const dayNamesAPI = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
const dayNamesDisplay = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Get current week dates
const getWeekDates = () => {
  const today = new Date();
  const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const monday = new Date(today);
  monday.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1));
  
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    return date.getDate();
  });
};

interface ClassSchedule {
  id: number;
  name: string;
  className: string;
  category: string;
  instructor: string;
  time: string;
  startTime: string;
  endTime: string;
  level: string;
  duration: number;
}

export default function ClassesScreen() {
  const router = useRouter();
  const today = new Date();
  const currentDayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1; // Convert to Mon=0
  
  const [selectedDay, setSelectedDay] = useState(currentDayIndex);
  const [classes, setClasses] = useState<ClassSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const weekDates = getWeekDates();
  const currentMonth = today.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const fetchSchedule = async (dayIndex: number) => {
    try {
      setLoading(true);
      setError(null);
      
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setError("Please login to view your schedule");
        setLoading(false);
        return;
      }

      const dayName = dayNamesAPI[dayIndex];
      const response = await fetch(`${API_URL}/students/me/schedule?day=${dayName}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        // Check if it's a "not found" type error (no enrollments)
        if (response.status === 404) {
          setClasses([]);
          return;
        }
        throw new Error("Failed to fetch schedule");
      }

      const data = await response.json();
      setClasses(data.schedule || []);
    } catch (err: any) {
      console.error("Fetch schedule error:", err);
      // If API fails, show empty state instead of error (more user-friendly)
      // This handles cases where student has no enrollments yet
      setClasses([]);
      // Only show error for actual network/server issues
      if (err.message?.includes("Network") || err.message?.includes("fetch")) {
        setError("Unable to connect. Please check your internet connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch schedule when day changes
  useEffect(() => {
    fetchSchedule(selectedDay);
  }, [selectedDay]);

  // Refresh when screen is focused
  useFocusEffect(
    useCallback(() => {
      fetchSchedule(selectedDay);
    }, [selectedDay])
  );

  const handleDayPress = (index: number) => {
    setSelectedDay(index);
  };

  const selectedDateText = `${dayNamesDisplay[selectedDay]}, ${today.toLocaleDateString("en-US", { month: "long" })} ${weekDates[selectedDay]}`;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Classes</Text>
        <Text style={styles.subtitle}>{currentMonth}</Text>
      </View>

      {/* Week Selector */}
      <View style={styles.weekContainer}>
        {weekDays.map((day, index) => (
          <Pressable
            key={day}
            style={[styles.dayButton, index === selectedDay && styles.dayButtonActive]}
            onPress={() => handleDayPress(index)}
          >
            <Text style={[styles.dayText, index === selectedDay && styles.dayTextActive]}>
              {day}
            </Text>
            <Text style={[styles.dateText, index === selectedDay && styles.dateTextActive]}>
              {weekDates[index]}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Classes List */}
      <ScrollView style={[styles.classesContainer, { flex: 1 }]} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <Text style={styles.dateHeader}>{selectedDateText}</Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary[400]} />
            <Text style={styles.loadingText}>Loading schedule...</Text>
          </View>
        ) : error ? (
          <View style={styles.noClassesContainer}>
            <Ionicons name="alert-circle-outline" size={48} color={Colors.status.error} />
            <Text style={styles.noClassesTitle}>Oops!</Text>
            <Text style={styles.noClassesText}>{error}</Text>
            <Pressable style={styles.retryButton} onPress={() => fetchSchedule(selectedDay)}>
              <Text style={styles.retryButtonText}>Try Again</Text>
            </Pressable>
          </View>
        ) : classes.length === 0 ? (
          <View style={styles.noClassesContainer}>
            <Ionicons name={selectedDay === 6 ? "sunny-outline" : "calendar-outline"} size={48} color={Colors.primary[400]} />
            <Text style={styles.noClassesTitle}>
              {selectedDay === 6 ? "It's a Holiday!" : "No Classes"}
            </Text>
            <Text style={styles.noClassesText}>
              {selectedDay === 6 
                ? "No classes scheduled for Sunday. Enjoy your day off!" 
                : "You don't have any classes scheduled for this day. Enroll in a batch to see your schedule here."}
            </Text>
            <Pressable 
              style={styles.exploreButton} 
              onPress={() => router.push("/explore" as any)}
            >
              <Text style={styles.exploreButtonText}>Explore Classes</Text>
            </Pressable>
          </View>
        ) : (
          classes.map((cls, index) => (
            <View key={cls.id || index} style={styles.classCard}>
              <View style={styles.timeContainer}>
                <View style={styles.timeDot} />
                {index < classes.length - 1 && <View style={styles.timeLine} />}
              </View>
              <View style={styles.classContent}>
                <Text style={styles.classTime}>{cls.time}</Text>
                <View style={styles.classDetails}>
                  <Text style={styles.className}>{cls.name}</Text>
                  <Text style={styles.classInstructor}>with {cls.instructor}</Text>
                </View>
                <View style={styles.classMetaRow}>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>{cls.level}</Text>
                  </View>
                  <Text style={styles.durationText}>{cls.duration} min</Text>
                </View>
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
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 4,
  },
  weekContainer: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingBottom: 20,
    gap: 8,
  },
  dayButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: Colors.background.card,
  },
  dayButtonActive: {
    backgroundColor: Colors.primary[400],
  },
  dayText: {
    fontSize: 12,
    fontWeight: "500",
    color: Colors.text.muted,
    marginBottom: 4,
  },
  dayTextActive: {
    color: Colors.background.default,
  },
  dateText: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  dateTextActive: {
    color: Colors.background.default,
  },
  classesContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  dateHeader: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text.secondary,
    marginBottom: 20,
  },
  classCard: {
    flexDirection: "row",
    marginBottom: 8,
  },
  timeContainer: {
    alignItems: "center",
    width: 24,
  },
  timeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary[400],
    marginTop: 4,
  },
  timeDotCompleted: {
    backgroundColor: Colors.status.success,
  },
  timeLine: {
    width: 2,
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginVertical: 4,
  },
  classContent: {
    flex: 1,
    marginLeft: 16,
    backgroundColor: Colors.background.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
  },
  classTime: {
    fontSize: 13,
    color: Colors.primary[400],
    fontWeight: "600",
    marginBottom: 8,
  },
  classDetails: {
    marginBottom: 12,
  },
  className: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text.primary,
  },
  classInstructor: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 2,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "rgba(45,212,191,0.1)",
  },
  statusBadgeCompleted: {
    backgroundColor: "rgba(34,197,94,0.1)",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.primary[400],
  },
  statusTextCompleted: {
    color: Colors.status.success,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  loadingText: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 12,
  },
  noClassesContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  noClassesTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  noClassesText: {
    fontSize: 14,
    color: Colors.text.muted,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: Colors.primary[400],
    borderRadius: 12,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.background.default,
  },
  exploreButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: Colors.primary[400],
    borderRadius: 12,
  },
  exploreButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.background.default,
  },
  classMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  durationText: {
    fontSize: 12,
    color: Colors.text.muted,
  },
});

