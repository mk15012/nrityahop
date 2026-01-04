import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator, Alert, Modal, TextInput, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

interface ProfileData {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  bio: string;
  experience: number;
  specializations: string[];
  totalClasses: number;
  totalStudents: number;
}

export default function InstructorProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [profile, setProfile] = useState<ProfileData>({
    id: 0,
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bio: "",
    experience: 0,
    specializations: [],
    totalClasses: 0,
    totalStudents: 0,
  });
  const [editForm, setEditForm] = useState({
    bio: "",
    experience: "",
    specializations: "",
  });

  const fetchProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const userData = await AsyncStorage.getItem("user");

      if (userData) {
        const user = JSON.parse(userData);
        setProfile((prev) => ({
          ...prev,
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          email: user.email || "",
          phone: user.phone || "",
        }));
      }

      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/dashboard/instructor`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        const specs = data.specializations
          ? typeof data.specializations === "string"
            ? JSON.parse(data.specializations)
            : data.specializations
          : [];

        setProfile((prev) => ({
          ...prev,
          id: data.id || 0,
          bio: data.bio || "",
          experience: data.experience || 0,
          specializations: specs,
          totalClasses: data.batches?.length || 0,
          totalStudents: data.totalStudents || 0,
        }));
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [])
  );

  const openEditModal = () => {
    setEditForm({
      bio: profile.bio,
      experience: String(profile.experience),
      specializations: profile.specializations.join(", "),
    });
    setShowEditModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = await AsyncStorage.getItem("token");
      const response = await fetch(`${API_URL}/instructors/${profile.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bio: editForm.bio,
          experience: parseInt(editForm.experience) || 0,
          specializations: editForm.specializations.split(",").map(s => s.trim()).filter(Boolean),
        }),
      });

      if (response.ok) {
        Alert.alert("Success", "Profile updated successfully!");
        setShowEditModal(false);
        fetchProfile();
      } else {
        Alert.alert("Error", "Failed to update profile");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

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
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to logout?")) {
        await performLogout();
      }
    } else {
      Alert.alert("Logout", "Are you sure you want to logout?", [
        { text: "Cancel", style: "cancel" },
        { text: "Logout", style: "destructive", onPress: performLogout },
      ]);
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
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {profile.firstName[0] || "I"}{profile.lastName[0] || ""}
              </Text>
            </View>
            <Pressable style={styles.editAvatarBtn} onPress={openEditModal}>
              <Ionicons name="pencil" size={14} color="#fff" />
            </Pressable>
          </View>
          <Text style={styles.name}>{profile.firstName} {profile.lastName}</Text>
          <Text style={styles.role}>Dance Instructor</Text>

          {/* Specializations */}
          {profile.specializations.length > 0 && (
            <View style={styles.specializationsContainer}>
              {profile.specializations.slice(0, 3).map((spec, index) => (
                <View key={index} style={styles.specializationTag}>
                  <Text style={styles.specializationText}>{spec}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{profile.experience}</Text>
            <Text style={styles.statLabel}>Years</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{profile.totalClasses}</Text>
            <Text style={styles.statLabel}>Classes</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{profile.totalStudents}</Text>
            <Text style={styles.statLabel}>Students</Text>
          </View>
        </View>

        {/* Bio */}
        {profile.bio && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About Me</Text>
            <View style={styles.bioCard}>
              <Text style={styles.bioText}>{profile.bio}</Text>
            </View>
          </View>
        )}

        {/* Contact Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="mail-outline" size={20} color="#A855F7" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{profile.email}</Text>
              </View>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons name="call-outline" size={20} color="#A855F7" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoValue}>{profile.phone || "Not provided"}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Pressable style={styles.editBtn} onPress={openEditModal}>
            <Ionicons name="create-outline" size={20} color="#A855F7" />
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </Pressable>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.menuCard}>
            <Pressable style={styles.menuItem}>
              <View style={[styles.menuIcon, { backgroundColor: "rgba(34, 197, 94, 0.15)" }]}>
                <Ionicons name="notifications-outline" size={20} color="#22C55E" />
              </View>
              <Text style={styles.menuText}>Notifications</Text>
              <Ionicons name="chevron-forward" size={20} color={Colors.text.muted} />
            </Pressable>
            <View style={styles.menuDivider} />
            <Pressable style={styles.menuItem}>
              <View style={[styles.menuIcon, { backgroundColor: "rgba(245, 158, 11, 0.15)" }]}>
                <Ionicons name="help-circle-outline" size={20} color="#F59E0B" />
              </View>
              <Text style={styles.menuText}>Help & Support</Text>
              <Ionicons name="chevron-forward" size={20} color={Colors.text.muted} />
            </Pressable>
          </View>
        </View>

        {/* Logout */}
        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={Colors.status.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </ScrollView>

      {/* Edit Modal */}
      <Modal visible={showEditModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <Pressable onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color={Colors.text.primary} />
              </Pressable>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Bio</Text>
                <TextInput
                  style={[styles.formInput, { height: 100, textAlignVertical: "top" }]}
                  value={editForm.bio}
                  onChangeText={(t) => setEditForm({ ...editForm, bio: t })}
                  placeholder="Tell students about yourself..."
                  placeholderTextColor={Colors.text.muted}
                  multiline
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Experience (years)</Text>
                <TextInput
                  style={styles.formInput}
                  value={editForm.experience}
                  onChangeText={(t) => setEditForm({ ...editForm, experience: t })}
                  placeholder="5"
                  placeholderTextColor={Colors.text.muted}
                  keyboardType="number-pad"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Specializations (comma-separated)</Text>
                <TextInput
                  style={styles.formInput}
                  value={editForm.specializations}
                  onChangeText={(t) => setEditForm({ ...editForm, specializations: t })}
                  placeholder="Kathak, Hip-Hop, Bollywood"
                  placeholderTextColor={Colors.text.muted}
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Pressable style={styles.cancelBtn} onPress={() => setShowEditModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable 
                style={[styles.saveBtn, saving && styles.saveBtnDisabled]} 
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveBtnText}>Save Changes</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background.default },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollView: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  profileHeader: { alignItems: "center", marginBottom: 24 },
  avatarContainer: { position: "relative", marginBottom: 16 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: "rgba(168, 85, 247, 0.2)", justifyContent: "center", alignItems: "center", borderWidth: 3, borderColor: "#A855F7" },
  avatarText: { color: "#A855F7", fontSize: 36, fontWeight: "700" },
  editAvatarBtn: { position: "absolute", bottom: 0, right: 0, width: 32, height: 32, borderRadius: 16, backgroundColor: "#A855F7", justifyContent: "center", alignItems: "center", borderWidth: 3, borderColor: Colors.background.default },
  name: { color: Colors.text.primary, fontSize: 24, fontWeight: "700", marginBottom: 4 },
  role: { color: "#A855F7", fontSize: 14, fontWeight: "500", marginBottom: 12 },
  specializationsContainer: { flexDirection: "row", gap: 8, flexWrap: "wrap", justifyContent: "center" },
  specializationTag: { backgroundColor: "rgba(168, 85, 247, 0.15)", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  specializationText: { color: "#A855F7", fontSize: 12, fontWeight: "500" },
  statsContainer: { flexDirection: "row", backgroundColor: Colors.background.card, borderRadius: 20, padding: 20, marginBottom: 24 },
  statItem: { flex: 1, alignItems: "center" },
  statValue: { color: Colors.text.primary, fontSize: 28, fontWeight: "700", marginBottom: 4 },
  statLabel: { color: Colors.text.muted, fontSize: 12 },
  statDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.1)" },
  section: { marginBottom: 24 },
  sectionTitle: { color: Colors.text.muted, fontSize: 14, fontWeight: "600", marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  bioCard: { backgroundColor: Colors.background.card, borderRadius: 16, padding: 16 },
  bioText: { color: Colors.text.secondary, fontSize: 15, lineHeight: 22 },
  infoCard: { backgroundColor: Colors.background.card, borderRadius: 16, padding: 4 },
  infoRow: { flexDirection: "row", alignItems: "center", padding: 16, gap: 12 },
  infoIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: "rgba(168, 85, 247, 0.15)", justifyContent: "center", alignItems: "center" },
  infoContent: { flex: 1 },
  infoLabel: { color: Colors.text.muted, fontSize: 12, marginBottom: 2 },
  infoValue: { color: Colors.text.primary, fontSize: 15 },
  infoDivider: { height: 1, backgroundColor: "rgba(255,255,255,0.05)", marginHorizontal: 16 },
  editBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(168, 85, 247, 0.15)", borderRadius: 16, padding: 16, gap: 8 },
  editBtnText: { color: "#A855F7", fontSize: 16, fontWeight: "600" },
  menuCard: { backgroundColor: Colors.background.card, borderRadius: 16, padding: 4 },
  menuItem: { flexDirection: "row", alignItems: "center", padding: 16, gap: 12 },
  menuIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  menuText: { flex: 1, color: Colors.text.primary, fontSize: 15, fontWeight: "500" },
  menuDivider: { height: 1, backgroundColor: "rgba(255,255,255,0.05)", marginHorizontal: 16 },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(239, 68, 68, 0.1)", borderRadius: 16, padding: 16, gap: 8 },
  logoutText: { color: Colors.status.error, fontSize: 16, fontWeight: "600" },
  // Modal styles
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: Colors.background.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: "70%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)" },
  modalTitle: { color: Colors.text.primary, fontSize: 20, fontWeight: "600" },
  modalBody: { padding: 20 },
  modalFooter: { flexDirection: "row", gap: 12, padding: 20, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.05)" },
  formGroup: { marginBottom: 16 },
  formLabel: { color: Colors.text.muted, fontSize: 13, marginBottom: 8 },
  formInput: { backgroundColor: Colors.background.light, borderRadius: 12, padding: 14, color: Colors.text.primary, fontSize: 15 },
  cancelBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: Colors.background.light, alignItems: "center" },
  cancelBtnText: { color: Colors.text.primary, fontSize: 15, fontWeight: "500" },
  saveBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: "#A855F7", alignItems: "center" },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
