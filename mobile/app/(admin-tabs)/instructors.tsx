import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator, TextInput, Alert, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

interface Instructor {
  id: number;
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specializations: string[];
  experience: number;
  bio: string;
  classes: number;
  status: string;
}

interface InstructorForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  specializations: string;
  experience: string;
  bio: string;
}

const emptyForm: InstructorForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  specializations: "",
  experience: "",
  bio: "",
};

export default function InstructorsScreen() {
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);
  const [form, setForm] = useState<InstructorForm>(emptyForm);
  const [saving, setSaving] = useState(false);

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
          userId: i.userId,
          firstName: i.user?.firstName || "",
          lastName: i.user?.lastName || "",
          email: i.user?.email || "",
          phone: i.user?.phone || "",
          specializations: i.specializations ? (typeof i.specializations === "string" ? JSON.parse(i.specializations) : i.specializations) : [],
          experience: i.experience || 0,
          bio: i.bio || "",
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

  const openAddModal = () => {
    setEditingInstructor(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (instructor: Instructor) => {
    setEditingInstructor(instructor);
    setForm({
      firstName: instructor.firstName,
      lastName: instructor.lastName,
      email: instructor.email,
      phone: instructor.phone,
      password: "",
      specializations: instructor.specializations.join(", "),
      experience: String(instructor.experience),
      bio: instructor.bio,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.firstName || !form.lastName || !form.email) {
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    if (!editingInstructor && !form.password) {
      Alert.alert("Error", "Password is required for new instructors");
      return;
    }

    setSaving(true);
    try {
      const token = await AsyncStorage.getItem("token");
      const url = editingInstructor
        ? `${API_URL}/instructors/${editingInstructor.id}`
        : `${API_URL}/instructors`;
      
      const body: any = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        specializations: form.specializations.split(",").map(s => s.trim()).filter(Boolean),
        experience: parseInt(form.experience) || 0,
        bio: form.bio,
      };

      if (!editingInstructor) {
        body.password = form.password;
      }

      const response = await fetch(url, {
        method: editingInstructor ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        Alert.alert("Success", editingInstructor ? "Instructor updated" : "Instructor created");
        setShowModal(false);
        fetchInstructors();
      } else {
        const error = await response.json();
        Alert.alert("Error", error.error || "Failed to save instructor");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to save instructor");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    Alert.alert("Delete Instructor", "Are you sure?", [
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
              Alert.alert("Success", "Instructor deleted");
              fetchInstructors();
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
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Instructors</Text>
            <Text style={styles.subtitle}>{instructors.length} total</Text>
          </View>
          <Pressable style={styles.addBtn} onPress={openAddModal}>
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
                  <Text style={styles.statText}>{instructor.experience} yrs</Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="book-outline" size={14} color={Colors.text.muted} />
                  <Text style={styles.statText}>{instructor.classes} classes</Text>
                </View>
              </View>

              {/* Actions */}
              <View style={styles.instructorActions}>
                <Pressable style={styles.actionBtn} onPress={() => openEditModal(instructor)}>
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

      {/* Add/Edit Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingInstructor ? "Edit Instructor" : "Add Instructor"}</Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={Colors.text.primary} />
              </Pressable>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>First Name *</Text>
                  <TextInput
                    style={styles.formInput}
                    value={form.firstName}
                    onChangeText={(t) => setForm({ ...form, firstName: t })}
                    placeholder="John"
                    placeholderTextColor={Colors.text.muted}
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>Last Name *</Text>
                  <TextInput
                    style={styles.formInput}
                    value={form.lastName}
                    onChangeText={(t) => setForm({ ...form, lastName: t })}
                    placeholder="Doe"
                    placeholderTextColor={Colors.text.muted}
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Email *</Text>
                <TextInput
                  style={styles.formInput}
                  value={form.email}
                  onChangeText={(t) => setForm({ ...form, email: t })}
                  placeholder="john@example.com"
                  placeholderTextColor={Colors.text.muted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Phone</Text>
                <TextInput
                  style={styles.formInput}
                  value={form.phone}
                  onChangeText={(t) => setForm({ ...form, phone: t })}
                  placeholder="+91 9876543210"
                  placeholderTextColor={Colors.text.muted}
                  keyboardType="phone-pad"
                />
              </View>

              {!editingInstructor && (
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Password *</Text>
                  <TextInput
                    style={styles.formInput}
                    value={form.password}
                    onChangeText={(t) => setForm({ ...form, password: t })}
                    placeholder="Min 6 characters"
                    placeholderTextColor={Colors.text.muted}
                    secureTextEntry
                  />
                </View>
              )}

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Specializations (comma-separated)</Text>
                <TextInput
                  style={styles.formInput}
                  value={form.specializations}
                  onChangeText={(t) => setForm({ ...form, specializations: t })}
                  placeholder="Kathak, Hip-Hop, Bollywood"
                  placeholderTextColor={Colors.text.muted}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Experience (years)</Text>
                <TextInput
                  style={styles.formInput}
                  value={form.experience}
                  onChangeText={(t) => setForm({ ...form, experience: t })}
                  placeholder="5"
                  placeholderTextColor={Colors.text.muted}
                  keyboardType="number-pad"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Bio</Text>
                <TextInput
                  style={[styles.formInput, { height: 80, textAlignVertical: "top" }]}
                  value={form.bio}
                  onChangeText={(t) => setForm({ ...form, bio: t })}
                  placeholder="Brief description..."
                  placeholderTextColor={Colors.text.muted}
                  multiline
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Pressable style={styles.cancelBtn} onPress={() => setShowModal(false)}>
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
                  <Text style={styles.saveBtnText}>{editingInstructor ? "Update" : "Create"}</Text>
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
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  title: { color: Colors.text.primary, fontSize: 28, fontWeight: "700" },
  subtitle: { color: Colors.text.muted, fontSize: 14 },
  addBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: "#F59E0B", justifyContent: "center", alignItems: "center" },
  searchContainer: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.background.card, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 20, gap: 12 },
  searchInput: { flex: 1, color: Colors.text.primary, fontSize: 16 },
  emptyCard: { backgroundColor: Colors.background.card, borderRadius: 20, padding: 48, alignItems: "center", gap: 12 },
  emptyTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: "600" },
  instructorCard: { backgroundColor: Colors.background.card, borderRadius: 16, padding: 16, marginBottom: 12 },
  instructorHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  instructorAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(168, 85, 247, 0.2)", justifyContent: "center", alignItems: "center" },
  avatarText: { color: "#A855F7", fontSize: 20, fontWeight: "600" },
  instructorInfo: { flex: 1, marginLeft: 12 },
  instructorName: { color: Colors.text.primary, fontSize: 17, fontWeight: "600" },
  instructorEmail: { color: Colors.text.muted, fontSize: 13, marginTop: 2 },
  specContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  specTag: { backgroundColor: "rgba(168, 85, 247, 0.15)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  specText: { color: "#A855F7", fontSize: 12, fontWeight: "500" },
  statsRow: { flexDirection: "row", gap: 20, marginBottom: 12 },
  statItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  statText: { color: Colors.text.muted, fontSize: 13 },
  instructorActions: { flexDirection: "row", justifyContent: "flex-end", gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.05)" },
  actionBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(59, 130, 246, 0.15)", justifyContent: "center", alignItems: "center" },
  actionBtnDanger: { width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(239, 68, 68, 0.15)", justifyContent: "center", alignItems: "center" },
  // Modal styles
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: Colors.background.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: "85%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.05)" },
  modalTitle: { color: Colors.text.primary, fontSize: 20, fontWeight: "600" },
  modalBody: { padding: 20 },
  modalFooter: { flexDirection: "row", gap: 12, padding: 20, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.05)" },
  formGroup: { marginBottom: 16 },
  formRow: { flexDirection: "row", gap: 12 },
  formLabel: { color: Colors.text.muted, fontSize: 13, marginBottom: 8 },
  formInput: { backgroundColor: Colors.background.light, borderRadius: 12, padding: 14, color: Colors.text.primary, fontSize: 15 },
  cancelBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: Colors.background.light, alignItems: "center" },
  cancelBtnText: { color: Colors.text.primary, fontSize: 15, fontWeight: "500" },
  saveBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: "#F59E0B", alignItems: "center" },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
