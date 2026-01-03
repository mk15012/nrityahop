import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const selectedDay = 2; // Wednesday

const classes = [
  { time: "10:00 AM", name: "Zumba Fitness", instructor: "Varsha", status: "completed" },
  { time: "4:00 PM", name: "Kids Batch", instructor: "Rupesh", status: "upcoming" },
  { time: "5:00 PM", name: "Kathak", instructor: "Varsha", status: "upcoming" },
  { time: "6:00 PM", name: "Bharatanatyam", instructor: "Varsha", status: "upcoming" },
  { time: "8:00 PM", name: "BollyHop", instructor: "Rupesh", status: "upcoming" },
];

export default function ClassesScreen() {
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Classes</Text>
        <Text style={styles.subtitle}>January 2026</Text>
      </View>

      {/* Week Selector */}
      <View style={styles.weekContainer}>
        {weekDays.map((day, index) => (
          <Pressable
            key={day}
            style={[styles.dayButton, index === selectedDay && styles.dayButtonActive]}
          >
            <Text style={[styles.dayText, index === selectedDay && styles.dayTextActive]}>
              {day}
            </Text>
            <Text style={[styles.dateText, index === selectedDay && styles.dateTextActive]}>
              {index + 1}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Classes List */}
      <ScrollView style={styles.classesContainer} showsVerticalScrollIndicator={false}>
        <Text style={styles.dateHeader}>Wednesday, January 3</Text>

        {classes.map((cls, index) => (
          <View key={index} style={styles.classCard}>
            <View style={styles.timeContainer}>
              <View style={[
                styles.timeDot,
                cls.status === "completed" && styles.timeDotCompleted
              ]} />
              {index < classes.length - 1 && <View style={styles.timeLine} />}
            </View>
            <View style={styles.classContent}>
              <Text style={styles.classTime}>{cls.time}</Text>
              <View style={styles.classDetails}>
                <Text style={styles.className}>{cls.name}</Text>
                <Text style={styles.classInstructor}>with {cls.instructor}</Text>
              </View>
              <View style={[
                styles.statusBadge,
                cls.status === "completed" && styles.statusBadgeCompleted
              ]}>
                <Text style={[
                  styles.statusText,
                  cls.status === "completed" && styles.statusTextCompleted
                ]}>
                  {cls.status === "completed" ? "Done" : "Upcoming"}
                </Text>
              </View>
            </View>
          </View>
        ))}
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
});

