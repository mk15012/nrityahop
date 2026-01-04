import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, Linking, Alert, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { useState, useCallback } from "react";
import { Colors } from "@/constants/Colors";
import AsyncStorage from "@react-native-async-storage/async-storage";

// WhatsApp number matching web app
const WHATSAPP_NUMBER = "+917977580785";

const menuItems = [
  { icon: "person-outline", label: "Edit Profile", href: "/profile/edit" },
  { icon: "notifications-outline", label: "Notifications", action: "notifications" },
  { icon: "logo-whatsapp", label: "Chat on WhatsApp", action: "whatsapp" },
  { icon: "call-outline", label: "Call Us", action: "call" },
  { icon: "help-circle-outline", label: "Help & Support", href: "/support" },
  { icon: "information-circle-outline", label: "About", action: "about" },
];

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<{ firstName: string; lastName: string; email: string } | null>(null);
  const [stats, setStats] = useState([
    { value: "-", label: "Months" },
    { value: "-", label: "Attendance" },
    { value: "-", label: "Classes" },
  ]);
  const [enrolledClasses, setEnrolledClasses] = useState<string[]>([]);

  // Reload user data when screen is focused
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        // Load user from storage
        const userData = await AsyncStorage.getItem("user");
        if (userData) {
          setUser(JSON.parse(userData));
        }

        // Fetch stats from API
        const token = await AsyncStorage.getItem("token");
        if (token) {
          try {
            const response = await fetch("http://localhost:5000/api/students/me/dashboard", {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
              const data = await response.json();
              
              // Calculate months (assuming enrollment date in data, otherwise use a default)
              const months = data.monthsEnrolled || "-";
              
              setStats([
                { value: String(months), label: "Months" },
                { value: `${data.attendancePercent || 0}%`, label: "Attendance" },
                { value: String(data.enrolledClasses || 0), label: "Classes" },
              ]);
            }

            // Fetch enrolled class names
            const enrollResponse = await fetch("http://localhost:5000/api/students/me/enrollments", {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (enrollResponse.ok) {
              const enrollData = await enrollResponse.json();
              const classNames = (enrollData.enrollments || [])
                .map((e: any) => e.batch?.class?.danceStyle?.name || e.batch?.class?.name)
                .filter((name: string | undefined) => name);
              setEnrolledClasses(classNames);
            }
          } catch (error) {
            console.error("Error fetching profile stats:", error);
          }
        }
      };
      loadData();
    }, [])
  );

  const showAlert = (title: string, message: string) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message, [{ text: "OK" }]);
    }
  };

  const handleMenuPress = (item: typeof menuItems[0]) => {
    if (item.action === "whatsapp") {
      Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER.replace("+", "")}?text=Hi! I have a query about Nritya Hop Dance Studio.`);
    } else if (item.action === "call") {
      Linking.openURL(`tel:${WHATSAPP_NUMBER}`);
    } else if (item.action === "notifications") {
      showAlert(
        "Notifications",
        "Push notifications are enabled.\n\nYou will receive:\n• Class reminders\n• Fee payment alerts\n• New batch announcements\n• Studio updates"
      );
    } else if (item.action === "about") {
      showAlert(
        "About Nritya Hop",
        "Nritya Hop Dance Studio\nVersion 1.0.0\n\n🩰 Where Passion Meets Grace\n\nWe offer professional dance training in Kathak, Bollywood, BollyHop, Contemporary, and more.\n\n📍 Mumbai, Maharashtra\n📞 +91 79775 80785\n\n© 2024 Nritya Hop. All rights reserved."
      );
    } else if (item.href) {
      router.push(item.href as any);
    }
  };

  const handleLogout = () => {
    const performLogout = async () => {
      try {
        // Clear all stored data
        await AsyncStorage.multiRemove(["token", "user"]);
        console.log("Logout: Storage cleared");
      } catch (error) {
        console.log("Logout storage error:", error);
      }
      
      // Navigate to welcome screen
      if (Platform.OS === "web") {
        // For web, force a full page reload to clear any cached state
        window.location.replace("/");
      } else {
        // For native, use router
        router.replace("/");
      }
    };

    if (Platform.OS === "web") {
      // Use browser confirm dialog for web
      if (window.confirm("Are you sure you want to logout?")) {
        performLogout();
      }
    } else {
      // Use native Alert for iOS/Android
      Alert.alert(
        "Logout",
        "Are you sure you want to logout?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Logout",
            style: "destructive",
            onPress: performLogout,
          },
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.firstName?.[0] || "U"}{user?.lastName?.[0] || ""}
              </Text>
            </View>
            <Pressable style={styles.editAvatarButton}>
              <Ionicons name="camera" size={16} color={Colors.text.primary} />
            </Pressable>
          </View>
          <Text style={styles.name}>{user?.firstName || "User"} {user?.lastName || ""}</Text>
          <Text style={styles.email}>{user?.email || "user@example.com"}</Text>
          {enrolledClasses.length > 0 && (
            <View style={styles.classesTag}>
              <Text style={styles.classesTagText}>
                {enrolledClasses.slice(0, 3).join(" • ")}
                {enrolledClasses.length > 3 ? ` +${enrolledClasses.length - 3}` : ""}
              </Text>
            </View>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          {stats.map((stat, index) => (
            <View key={index} style={styles.statItem}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <Pressable
              key={index}
              style={styles.menuItem}
              onPress={() => handleMenuPress(item)}
            >
              <View style={styles.menuItemLeft}>
                <View style={styles.menuItemIcon}>
                  <Ionicons name={item.icon as any} size={22} color={Colors.text.secondary} />
                </View>
                <Text style={styles.menuItemLabel}>{item.label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.text.muted} />
            </Pressable>
          ))}
        </View>

        {/* Logout Button */}
        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color={Colors.status.error} />
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>

        {/* App Version */}
        <Text style={styles.versionText}>Nritya Hop v1.0.0</Text>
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
    alignItems: "center",
    paddingTop: 32,
    paddingBottom: 24,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary[400],
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 36,
    fontWeight: "700",
    color: Colors.background.default,
  },
  editAvatarButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.background.card,
    borderWidth: 2,
    borderColor: Colors.background.default,
    justifyContent: "center",
    alignItems: "center",
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text.primary,
  },
  email: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 4,
  },
  classesTag: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.primary[400] + "20",
    borderRadius: 20,
  },
  classesTagText: {
    fontSize: 13,
    color: Colors.primary[400],
    fontWeight: "500",
  },
  statsContainer: {
    flexDirection: "row",
    marginHorizontal: 20,
    backgroundColor: Colors.background.card,
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
  },
  statItem: {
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
  },
  menuContainer: {
    marginHorizontal: 20,
    backgroundColor: Colors.background.card,
    borderRadius: 24,
    overflow: "hidden",
    marginBottom: 24,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  menuItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.05)",
    justifyContent: "center",
    alignItems: "center",
  },
  menuItemLabel: {
    fontSize: 15,
    color: Colors.text.primary,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.status.error + "40",
    marginBottom: 24,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.status.error,
  },
  versionText: {
    textAlign: "center",
    fontSize: 12,
    color: Colors.text.muted,
    marginBottom: 32,
  },
});

