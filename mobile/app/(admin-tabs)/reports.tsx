import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator, Alert, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

interface ReportData {
  totalStudents: number;
  activeStudents: number;
  totalInstructors: number;
  totalClasses: number;
  totalBatches: number;
  totalRevenue: number;
  avgAttendance: number;
  classesThisMonth: number;
  enrollmentTrend: { month: string; count: number }[];
  topClasses: { name: string; count: number }[];
}

export default function ReportsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [data, setData] = useState<ReportData>({
    totalStudents: 0,
    activeStudents: 0,
    totalInstructors: 0,
    totalClasses: 0,
    totalBatches: 0,
    totalRevenue: 0,
    avgAttendance: 0,
    classesThisMonth: 0,
    enrollmentTrend: [],
    topClasses: [],
  });

  const fetchData = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/reports/data`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const result = await response.json();
        // Safely merge with defaults to prevent undefined errors
        setData({
          totalStudents: result.totalStudents || 0,
          activeStudents: result.activeStudents || 0,
          totalInstructors: result.totalInstructors || 0,
          totalClasses: result.totalClasses || 0,
          totalBatches: result.totalBatches || 0,
          totalRevenue: result.totalRevenue || 0,
          avgAttendance: result.avgAttendance || 0,
          classesThisMonth: result.classesThisMonth || 0,
          enrollmentTrend: result.enrollmentTrend || [],
          topClasses: result.topClasses || [],
        });
      }
    } catch (error) {
      console.error("Error fetching report data:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  const downloadReport = async (reportType: string) => {
    setDownloading(reportType);
    try {
      const token = await AsyncStorage.getItem("token");
      // For mobile, we'll open the URL in the browser which will trigger download
      const url = `${API_URL}/reports/download/${reportType}`;
      
      // Note: On mobile, direct CSV download isn't straightforward
      // We'll show an alert that this feature works best on web
      Alert.alert(
        "Download Report",
        "Report downloads are optimized for the web admin portal. Would you like to open it in your browser?",
        [
          { text: "Cancel", style: "cancel" },
          { 
            text: "Open in Browser", 
            onPress: () => Linking.openURL(url) 
          },
        ]
      );
    } catch (error) {
      Alert.alert("Error", "Failed to download report");
    } finally {
      setDownloading(null);
    }
  };

  const reports = [
    { id: "revenue", name: "Revenue Report", icon: "cash-outline", color: "#22C55E", description: "Payment history and revenue breakdown" },
    { id: "attendance", name: "Attendance Report", icon: "checkmark-done-outline", color: "#3B82F6", description: "Student attendance records" },
    { id: "enrollment", name: "Enrollment Report", icon: "people-outline", color: "#A855F7", description: "Class enrollment statistics" },
    { id: "class-performance", name: "Class Performance", icon: "trending-up-outline", color: "#F59E0B", description: "Class metrics and trends" },
    { id: "students", name: "Students List", icon: "person-outline", color: "#EC4899", description: "Complete student directory" },
  ];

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
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Reports & Analytics</Text>
            <Text style={styles.subtitle}>View metrics and download reports</Text>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: "rgba(34, 197, 94, 0.15)" }]}>
            <Text style={[styles.statValue, { color: "#22C55E" }]}>₹{(data.totalRevenue / 1000).toFixed(0)}K</Text>
            <Text style={styles.statLabel}>Revenue</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "rgba(59, 130, 246, 0.15)" }]}>
            <Text style={[styles.statValue, { color: "#3B82F6" }]}>{data.activeStudents}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "rgba(168, 85, 247, 0.15)" }]}>
            <Text style={[styles.statValue, { color: "#A855F7" }]}>{data.avgAttendance}%</Text>
            <Text style={styles.statLabel}>Attendance</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "rgba(245, 158, 11, 0.15)" }]}>
            <Text style={[styles.statValue, { color: "#F59E0B" }]}>{data.classesThisMonth}</Text>
            <Text style={styles.statLabel}>Classes/Mo</Text>
          </View>
        </View>

        {/* Top Classes */}
        {data.topClasses && data.topClasses.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top Classes by Enrollment</Text>
            <View style={styles.topClassesCard}>
              {data.topClasses.slice(0, 5).map((cls, index) => (
                <View key={index} style={styles.topClassRow}>
                  <View style={styles.topClassRank}>
                    <Text style={styles.rankText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.topClassName}>{cls.name}</Text>
                  <Text style={styles.topClassCount}>{cls.count} students</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Download Reports */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Download Reports</Text>
          {reports.map((report) => (
            <Pressable 
              key={report.id} 
              style={styles.reportCard}
              onPress={() => downloadReport(report.id)}
              disabled={downloading === report.id}
            >
              <View style={[styles.reportIcon, { backgroundColor: `${report.color}20` }]}>
                <Ionicons name={report.icon as any} size={24} color={report.color} />
              </View>
              <View style={styles.reportInfo}>
                <Text style={styles.reportName}>{report.name}</Text>
                <Text style={styles.reportDesc}>{report.description}</Text>
              </View>
              {downloading === report.id ? (
                <ActivityIndicator size="small" color={report.color} />
              ) : (
                <Ionicons name="download-outline" size={22} color={Colors.text.muted} />
              )}
            </Pressable>
          ))}
        </View>

        {/* Summary Cards */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.overviewGrid}>
            <View style={styles.overviewCard}>
              <Ionicons name="people" size={24} color="#3B82F6" />
              <Text style={styles.overviewValue}>{data.totalStudents}</Text>
              <Text style={styles.overviewLabel}>Total Students</Text>
            </View>
            <View style={styles.overviewCard}>
              <Ionicons name="school" size={24} color="#A855F7" />
              <Text style={styles.overviewValue}>{data.totalInstructors}</Text>
              <Text style={styles.overviewLabel}>Instructors</Text>
            </View>
            <View style={styles.overviewCard}>
              <Ionicons name="book" size={24} color="#22C55E" />
              <Text style={styles.overviewValue}>{data.totalClasses}</Text>
              <Text style={styles.overviewLabel}>Classes</Text>
            </View>
            <View style={styles.overviewCard}>
              <Ionicons name="layers" size={24} color="#F59E0B" />
              <Text style={styles.overviewValue}>{data.totalBatches}</Text>
              <Text style={styles.overviewLabel}>Batches</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background.default },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollView: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 24, gap: 12 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.background.card, justifyContent: "center", alignItems: "center" },
  title: { color: Colors.text.primary, fontSize: 24, fontWeight: "700" },
  subtitle: { color: Colors.text.muted, fontSize: 14 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 24 },
  statCard: { width: "48%", padding: 16, borderRadius: 14, alignItems: "center" },
  statValue: { fontSize: 24, fontWeight: "700", marginBottom: 4 },
  statLabel: { color: Colors.text.muted, fontSize: 12 },
  section: { marginBottom: 24 },
  sectionTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: "600", marginBottom: 12 },
  topClassesCard: { backgroundColor: Colors.background.card, borderRadius: 16, padding: 16 },
  topClassRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)" },
  topClassRank: { width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(245, 158, 11, 0.15)", justifyContent: "center", alignItems: "center", marginRight: 12 },
  rankText: { color: "#F59E0B", fontSize: 14, fontWeight: "600" },
  topClassName: { flex: 1, color: Colors.text.primary, fontSize: 15 },
  topClassCount: { color: Colors.text.muted, fontSize: 13 },
  reportCard: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.background.card, borderRadius: 14, padding: 16, marginBottom: 10, gap: 12 },
  reportIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: "center", alignItems: "center" },
  reportInfo: { flex: 1 },
  reportName: { color: Colors.text.primary, fontSize: 15, fontWeight: "600", marginBottom: 2 },
  reportDesc: { color: Colors.text.muted, fontSize: 12 },
  overviewGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  overviewCard: { width: "48%", backgroundColor: Colors.background.card, borderRadius: 14, padding: 16, alignItems: "center", gap: 8 },
  overviewValue: { color: Colors.text.primary, fontSize: 28, fontWeight: "700" },
  overviewLabel: { color: Colors.text.muted, fontSize: 12 },
});

