import { View, Text, StyleSheet, Pressable, SafeAreaView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";

export default function AttendanceScreen() {
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Mark Attendance</Text>
        <Text style={styles.subtitle}>Scan the QR code at your class</Text>
      </View>

      {/* QR Scanner Area */}
      <View style={styles.scannerContainer}>
        <View style={styles.scannerFrame}>
          <View style={[styles.corner, styles.cornerTopLeft]} />
          <View style={[styles.corner, styles.cornerTopRight]} />
          <View style={[styles.corner, styles.cornerBottomLeft]} />
          <View style={[styles.corner, styles.cornerBottomRight]} />

          <View style={styles.scannerContent}>
            <Ionicons name="qr-code" size={80} color={Colors.text.muted} />
            <Text style={styles.scannerText}>Position QR code here</Text>
          </View>
        </View>

        <Pressable style={styles.scanButton}>
          <Ionicons name="camera" size={24} color={Colors.background.default} />
          <Text style={styles.scanButtonText}>Open Camera</Text>
        </Pressable>
      </View>

      {/* Current Class Info */}
      <View style={styles.currentClass}>
        <View style={styles.currentClassHeader}>
          <Ionicons name="time" size={20} color={Colors.primary[400]} />
          <Text style={styles.currentClassTitle}>Current Class</Text>
        </View>
        <View style={styles.currentClassDetails}>
          <Text style={styles.currentClassName}>Kathak</Text>
          <Text style={styles.currentClassTime}>5:00 PM - 6:00 PM</Text>
          <Text style={styles.currentClassInstructor}>with Varsha • Studio A</Text>
        </View>
      </View>

      {/* Attendance Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>85%</Text>
          <Text style={styles.statLabel}>This Month</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCard}>
          <Text style={styles.statValue}>12</Text>
          <Text style={styles.statLabel}>Classes Attended</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCard}>
          <Text style={styles.statValue}>2</Text>
          <Text style={styles.statLabel}>Missed</Text>
        </View>
      </View>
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
    paddingBottom: 24,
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
  scannerContainer: {
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  scannerFrame: {
    width: 280,
    height: 280,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  corner: {
    position: "absolute",
    width: 40,
    height: 40,
    borderColor: Colors.primary[400],
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 16,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 16,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 16,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 16,
  },
  scannerContent: {
    alignItems: "center",
  },
  scannerText: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 16,
  },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.primary[400],
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
  },
  scanButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.background.default,
  },
  currentClass: {
    marginHorizontal: 20,
    backgroundColor: Colors.background.card,
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
  },
  currentClassHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  currentClassTitle: {
    fontSize: 14,
    color: Colors.primary[400],
    fontWeight: "600",
  },
  currentClassDetails: {},
  currentClassName: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  currentClassTime: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 4,
  },
  currentClassInstructor: {
    fontSize: 14,
    color: Colors.text.muted,
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: "row",
    marginHorizontal: 20,
    backgroundColor: Colors.background.card,
    borderRadius: 24,
    padding: 20,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.primary[400],
  },
  statLabel: {
    fontSize: 12,
    color: Colors.text.muted,
    marginTop: 4,
    textAlign: "center",
  },
  statDivider: {
    width: 1,
    height: "100%",
    backgroundColor: "rgba(255,255,255,0.1)",
  },
});

