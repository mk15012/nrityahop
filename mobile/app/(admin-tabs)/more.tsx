import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, Alert, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

export default function MoreScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      const loadUser = async () => {
        const userData = await AsyncStorage.getItem("user");
        if (userData) {
          setUser(JSON.parse(userData));
        }
      };
      loadUser();
    }, [])
  );

  const performLogout = async () => {
    try {
      await AsyncStorage.clear();
      console.log("Logout: Storage cleared");
      if (Platform.OS === "web") {
        window.location.replace("/");
      } else {
        router.replace("/");
      }
    } catch (error) {
      console.error("Logout error:", error);
      router.replace("/");
    }
  };

  const handleLogout = async () => {
    // Alert.alert doesn't work on web, use confirm instead
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to logout?")) {
        await performLogout();
      }
    } else {
      Alert.alert("Logout", "Are you sure you want to logout?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: performLogout,
        },
      ]);
    }
  };

  const menuItems = [
    { id: "studios", title: "Studios", subtitle: "Manage studio spaces", icon: "business", color: "#F59E0B", route: "/(admin-tabs)/studios" },
    { id: "reports", title: "Reports & Analytics", subtitle: "View metrics and download reports", icon: "bar-chart", color: "#22C55E", route: "/(admin-tabs)/reports" },
    { id: "profile", title: "My Profile", subtitle: "Account settings", icon: "person", color: "#3B82F6", route: "/(admin-tabs)/profile" },
  ];

  const showAlert = (title: string, message: string) => {
    if (Platform.OS === "web") {
      alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleSettingsPress = (id: string) => {
    switch (id) {
      case "notifications":
        showAlert("Notifications", "Notification settings will be available in a future update.");
        break;
      case "settings":
        showAlert("App Settings", "App settings include:\n\n• Theme: Dark (default)\n• Language: English\n• Version: 1.0.0\n\nMore settings coming soon!");
        break;
      case "help":
        showAlert("Help & Support", "For support, please contact:\n\n📧 info@nrityahop.com\n📞 +91 79775 80785\n\nOr visit our website at nrityahop.com");
        break;
    }
  };

  const settingsItems = [
    { id: "notifications", title: "Notifications", icon: "notifications-outline", color: "#A855F7" },
    { id: "settings", title: "App Settings", icon: "settings-outline", color: "#6366F1" },
    { id: "help", title: "Help & Support", icon: "help-circle-outline", color: "#EC4899" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.firstName?.[0] || "A"}{user?.lastName?.[0] || ""}
              </Text>
            </View>
            <View style={styles.adminBadge}>
              <Ionicons name="shield-checkmark" size={12} color="#fff" />
            </View>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.firstName} {user?.lastName}</Text>
            <Text style={styles.userRole}>Administrator</Text>
          </View>
        </View>

        {/* Main Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Management</Text>
          <View style={styles.menuCard}>
            {menuItems.map((item, index) => (
              <Pressable 
                key={item.id} 
                style={[styles.menuItem, index < menuItems.length - 1 && styles.menuItemBorder]}
                onPress={() => router.push(item.route as any)}
              >
                <View style={[styles.menuIcon, { backgroundColor: `${item.color}20` }]}>
                  <Ionicons name={item.icon as any} size={22} color={item.color} />
                </View>
                <View style={styles.menuContent}>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.text.muted} />
              </Pressable>
            ))}
          </View>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.menuCard}>
            {settingsItems.map((item, index) => (
              <Pressable 
                key={item.id} 
                style={[styles.menuItem, index < settingsItems.length - 1 && styles.menuItemBorder]}
                onPress={() => handleSettingsPress(item.id)}
              >
                <View style={[styles.menuIcon, { backgroundColor: `${item.color}20` }]}>
                  <Ionicons name={item.icon as any} size={22} color={item.color} />
                </View>
                <Text style={styles.menuTitleSimple}>{item.title}</Text>
                <Ionicons name="chevron-forward" size={20} color={Colors.text.muted} />
              </Pressable>
            ))}
          </View>
        </View>

        {/* Logout */}
        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={Colors.status.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>

        {/* App Version */}
        <Text style={styles.version}>Nritya Hop Admin v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background.default },
  scrollView: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  header: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.background.card, borderRadius: 20, padding: 20, marginBottom: 24, gap: 16 },
  avatarContainer: { position: "relative" },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: "rgba(245, 158, 11, 0.2)", justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: "#F59E0B" },
  avatarText: { color: "#F59E0B", fontSize: 24, fontWeight: "700" },
  adminBadge: { position: "absolute", bottom: -2, right: -2, width: 24, height: 24, borderRadius: 12, backgroundColor: "#F59E0B", justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: Colors.background.card },
  userInfo: { flex: 1 },
  userName: { color: Colors.text.primary, fontSize: 20, fontWeight: "600", marginBottom: 4 },
  userRole: { color: "#F59E0B", fontSize: 14, fontWeight: "500" },
  section: { marginBottom: 24 },
  sectionTitle: { color: Colors.text.muted, fontSize: 13, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 12 },
  menuCard: { backgroundColor: Colors.background.card, borderRadius: 16, overflow: "hidden" },
  menuItem: { flexDirection: "row", alignItems: "center", padding: 16, gap: 14 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)" },
  menuIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  menuContent: { flex: 1 },
  menuTitle: { color: Colors.text.primary, fontSize: 16, fontWeight: "500", marginBottom: 2 },
  menuSubtitle: { color: Colors.text.muted, fontSize: 13 },
  menuTitleSimple: { flex: 1, color: Colors.text.primary, fontSize: 16, fontWeight: "500" },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(239, 68, 68, 0.1)", borderRadius: 16, padding: 16, gap: 8, marginBottom: 16 },
  logoutText: { color: Colors.status.error, fontSize: 16, fontWeight: "600" },
  version: { textAlign: "center", color: Colors.text.muted, fontSize: 12 },
});

