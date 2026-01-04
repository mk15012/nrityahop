import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator, TextInput, Alert, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

interface Student {
  id: number;
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  enrollments: number;
  status: string;
}

interface StudentForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}

const emptyForm: StudentForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
};

export default function StudentsScreen() {
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [form, setForm] = useState<StudentForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchStudents = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        const formattedStudents = (data.students || []).map((s: any) => ({
          id: s.id,
          userId: s.userId,
          firstName: s.user?.firstName || "",
          lastName: s.user?.lastName || "",
          email: s.user?.email || "",
          phone: s.user?.phone || "",
          enrollments: s._count?.enrollments || s.enrollments?.length || 0,
          status: s.user?.status || "ACTIVE",
        }));
        setStudents(formattedStudents);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchStudents();
    }, [])
  );

  const filteredStudents = students.filter((s) => {
    const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase()) || s.email.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const openAddModal = () => {
    setEditingStudent(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setForm({
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      phone: student.phone,
      password: "",
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.firstName || !form.lastName || !form.email) {
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    if (!editingStudent && !form.password) {
      Alert.alert("Error", "Password is required for new students");
      return;
    }

    setSaving(true);
    try {
      const token = await AsyncStorage.getItem("token");
      const url = editingStudent
        ? `${API_URL}/students/${editingStudent.id}`
        : `${API_URL}/students`;
      
      const body: any = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
      };

      if (!editingStudent) {
        body.password = form.password;
      }

      const response = await fetch(url, {
        method: editingStudent ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        Alert.alert("Success", editingStudent ? "Student updated" : "Student created");
        setShowModal(false);
        fetchStudents();
      } else {
        const error = await response.json();
        Alert.alert("Error", error.error || "Failed to save student");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to save student");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    Alert.alert("Delete Student", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem("token");
            const response = await fetch(`${API_URL}/students/${id}`, {
              method: "DELETE",
              headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
              Alert.alert("Success", "Student deleted");
              fetchStudents();
            }
          } catch (error) {
            Alert.alert("Error", "Failed to delete student");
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
            <Text style={styles.title}>Students</Text>
            <Text style={styles.subtitle}>{students.length} total</Text>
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
            placeholder="Search students..."
            placeholderTextColor={Colors.text.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Students List */}
        {filteredStudents.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="people-outline" size={48} color={Colors.text.muted} />
            <Text style={styles.emptyTitle}>No Students Found</Text>
          </View>
        ) : (
          filteredStudents.map((student) => (
            <View key={student.id} style={styles.studentCard}>
              <View style={styles.studentAvatar}>
                <Text style={styles.avatarText}>{student.firstName[0] || "S"}</Text>
              </View>
              <View style={styles.studentInfo}>
                <Text style={styles.studentName}>{student.firstName} {student.lastName}</Text>
                <Text style={styles.studentEmail}>{student.email}</Text>
                <View style={styles.studentMeta}>
                  <View style={styles.metaItem}>
                    <Ionicons name="book-outline" size={14} color={Colors.text.muted} />
                    <Text style={styles.metaText}>{student.enrollments} classes</Text>
                  </View>
                  <View style={[styles.statusBadge, student.status !== "ACTIVE" && styles.statusBadgeInactive]}>
                    <Text style={[styles.statusText, student.status !== "ACTIVE" && styles.statusTextInactive]}>
                      {student.status}
                    </Text>
                  </View>
                </View>
              </View>
              <View style={styles.studentActions}>
                <Pressable style={styles.actionBtn} onPress={() => openEditModal(student)}>
                  <Ionicons name="create-outline" size={18} color="#3B82F6" />
                </Pressable>
                <Pressable style={styles.actionBtnDanger} onPress={() => handleDelete(student.id)}>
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
              <Text style={styles.modalTitle}>{editingStudent ? "Edit Student" : "Add Student"}</Text>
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

              {!editingStudent && (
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
                  <Text style={styles.saveBtnText}>{editingStudent ? "Update" : "Create"}</Text>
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
  studentCard: { flexDirection: "row", alignItems: "flex-start", backgroundColor: Colors.background.card, borderRadius: 16, padding: 16, marginBottom: 12, gap: 12 },
  studentAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: "rgba(59, 130, 246, 0.2)", justifyContent: "center", alignItems: "center" },
  avatarText: { color: "#3B82F6", fontSize: 18, fontWeight: "600" },
  studentInfo: { flex: 1 },
  studentName: { color: Colors.text.primary, fontSize: 16, fontWeight: "600", marginBottom: 2 },
  studentEmail: { color: Colors.text.muted, fontSize: 13, marginBottom: 8 },
  studentMeta: { flexDirection: "row", alignItems: "center", gap: 12 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { color: Colors.text.muted, fontSize: 12 },
  statusBadge: { backgroundColor: "rgba(34, 197, 94, 0.15)", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  statusBadgeInactive: { backgroundColor: "rgba(239, 68, 68, 0.15)" },
  statusText: { color: "#22C55E", fontSize: 11, fontWeight: "500" },
  statusTextInactive: { color: "#EF4444" },
  studentActions: { gap: 8 },
  actionBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(59, 130, 246, 0.15)", justifyContent: "center", alignItems: "center" },
  actionBtnDanger: { width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(239, 68, 68, 0.15)", justifyContent: "center", alignItems: "center" },
  // Modal styles
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: Colors.background.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: "80%" },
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
