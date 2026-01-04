import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator, TextInput, Alert, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

interface ClassItem {
  id: number;
  name: string;
  classId: number;
  className: string;
  instructorId: number;
  instructor: string;
  students: number;
  schedule: string;
  days: string[];
  startTime: string;
  endTime: string;
  monthlyFee: number;
  isActive: boolean;
}

interface ClassOption { id: number; name: string; }
interface InstructorOption { id: number; name: string; }

interface BatchForm {
  name: string;
  classId: string;
  instructorId: string;
  days: string[];
  startTime: string;
  endTime: string;
  monthlyFee: string;
}

const emptyForm: BatchForm = {
  name: "",
  classId: "",
  instructorId: "",
  days: [],
  startTime: "10:00",
  endTime: "11:00",
  monthlyFee: "",
};

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];

export default function ClassesScreen() {
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [form, setForm] = useState<BatchForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [classOptions, setClassOptions] = useState<ClassOption[]>([]);
  const [instructorOptions, setInstructorOptions] = useState<InstructorOption[]>([]);

  const fetchClasses = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/batches`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        const formattedClasses = (data.batches || []).map((batch: any) => {
          const daysArray = typeof batch.days === "string" ? JSON.parse(batch.days) : batch.days;
          const scheduleStr = Array.isArray(daysArray)
            ? `${daysArray.map((d: string) => d.slice(0, 3)).join(", ")} • ${batch.startTime}`
            : "TBD";

          return {
            id: batch.id,
            name: batch.name,
            classId: batch.classId,
            className: batch.class?.name || batch.name,
            instructorId: batch.instructorId,
            instructor: batch.instructor?.user?.firstName || "TBD",
            students: batch._count?.enrollments || 0,
            schedule: scheduleStr,
            days: Array.isArray(daysArray) ? daysArray : [],
            startTime: batch.startTime || "10:00",
            endTime: batch.endTime || "11:00",
            monthlyFee: batch.monthlyFee || 0,
            isActive: batch.isActive,
          };
        });
        setClasses(formattedClasses);
      }
    } catch (error) {
      console.error("Error fetching classes:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      
      const [classesRes, instructorsRes] = await Promise.all([
        fetch(`${API_URL}/classes`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_URL}/instructors`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (classesRes.ok) {
        const data = await classesRes.json();
        setClassOptions((data.classes || []).map((c: any) => ({ id: c.id, name: c.name })));
      }
      if (instructorsRes.ok) {
        const data = await instructorsRes.json();
        setInstructorOptions((data.instructors || []).map((i: any) => ({ 
          id: i.id, 
          name: `${i.user?.firstName || ""} ${i.user?.lastName || ""}`.trim() 
        })));
      }
    } catch (error) {
      console.error("Error fetching options:", error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchClasses();
      fetchOptions();
    }, [])
  );

  const filteredClasses = classes.filter((c) =>
    c.className.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAddModal = () => {
    setEditingClass(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (cls: ClassItem) => {
    setEditingClass(cls);
    setForm({
      name: cls.name,
      classId: String(cls.classId),
      instructorId: String(cls.instructorId),
      days: cls.days,
      startTime: cls.startTime,
      endTime: cls.endTime,
      monthlyFee: String(cls.monthlyFee),
    });
    setShowModal(true);
  };

  const toggleDay = (day: string) => {
    setForm(prev => ({
      ...prev,
      days: prev.days.includes(day) 
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }));
  };

  const handleSave = async () => {
    if (!form.name || !form.classId || !form.instructorId || form.days.length === 0) {
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    setSaving(true);
    try {
      const token = await AsyncStorage.getItem("token");
      const url = editingClass
        ? `${API_URL}/batches/${editingClass.id}`
        : `${API_URL}/batches`;
      
      const response = await fetch(url, {
        method: editingClass ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name,
          classId: parseInt(form.classId),
          instructorId: parseInt(form.instructorId),
          days: form.days,
          startTime: form.startTime,
          endTime: form.endTime,
          monthlyFee: parseFloat(form.monthlyFee) || 0,
        }),
      });

      if (response.ok) {
        Alert.alert("Success", editingClass ? "Class updated" : "Class created");
        setShowModal(false);
        fetchClasses();
      } else {
        const error = await response.json();
        Alert.alert("Error", error.error || "Failed to save class");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to save class");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    Alert.alert("Delete Class", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem("token");
            const response = await fetch(`${API_URL}/batches/${id}`, {
              method: "DELETE",
              headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
              Alert.alert("Success", "Class deleted");
              fetchClasses();
            }
          } catch (error) {
            Alert.alert("Error", "Failed to delete class");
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
            <Text style={styles.title}>Classes</Text>
            <Text style={styles.subtitle}>{classes.length} batches</Text>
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
            placeholder="Search classes..."
            placeholderTextColor={Colors.text.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Classes List */}
        {filteredClasses.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="book-outline" size={48} color={Colors.text.muted} />
            <Text style={styles.emptyTitle}>No Classes Found</Text>
          </View>
        ) : (
          filteredClasses.map((cls) => (
            <View key={cls.id} style={styles.classCard}>
              <View style={styles.classHeader}>
                <View style={styles.classIcon}>
                  <Ionicons name="musical-notes" size={20} color="#F59E0B" />
                </View>
                <View style={styles.classInfo}>
                  <Text style={styles.className}>{cls.className}</Text>
                  <Text style={styles.classInstructor}>By {cls.instructor}</Text>
                </View>
                <View style={[styles.statusBadge, !cls.isActive && styles.statusBadgeInactive]}>
                  <Text style={[styles.statusText, !cls.isActive && styles.statusTextInactive]}>
                    {cls.isActive ? "Active" : "Inactive"}
                  </Text>
                </View>
              </View>
              <View style={styles.classDetails}>
                <View style={styles.detailItem}>
                  <Ionicons name="people-outline" size={16} color={Colors.text.muted} />
                  <Text style={styles.detailText}>{cls.students} students</Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="time-outline" size={16} color={Colors.text.muted} />
                  <Text style={styles.detailText}>{cls.schedule}</Text>
                </View>
              </View>
              <View style={styles.classActions}>
                <Pressable style={styles.actionBtn} onPress={() => openEditModal(cls)}>
                  <Ionicons name="create-outline" size={18} color="#3B82F6" />
                </Pressable>
                <Pressable style={styles.actionBtnDanger} onPress={() => handleDelete(cls.id)}>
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
              <Text style={styles.modalTitle}>{editingClass ? "Edit Class" : "Add Class"}</Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={Colors.text.primary} />
              </Pressable>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Batch Name *</Text>
                <TextInput
                  style={styles.formInput}
                  value={form.name}
                  onChangeText={(t) => setForm({ ...form, name: t })}
                  placeholder="e.g., Kathak - Batch A"
                  placeholderTextColor={Colors.text.muted}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Class Type *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionsScroll}>
                  {classOptions.map(c => (
                    <Pressable 
                      key={c.id} 
                      style={[styles.optionChip, form.classId === String(c.id) && styles.optionChipActive]}
                      onPress={() => setForm({ ...form, classId: String(c.id) })}
                    >
                      <Text style={[styles.optionChipText, form.classId === String(c.id) && styles.optionChipTextActive]}>
                        {c.name}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Instructor *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionsScroll}>
                  {instructorOptions.map(i => (
                    <Pressable 
                      key={i.id} 
                      style={[styles.optionChip, form.instructorId === String(i.id) && styles.optionChipActive]}
                      onPress={() => setForm({ ...form, instructorId: String(i.id) })}
                    >
                      <Text style={[styles.optionChipText, form.instructorId === String(i.id) && styles.optionChipTextActive]}>
                        {i.name}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Days *</Text>
                <View style={styles.daysContainer}>
                  {DAYS.map(day => (
                    <Pressable
                      key={day}
                      style={[styles.dayChip, form.days.includes(day) && styles.dayChipActive]}
                      onPress={() => toggleDay(day)}
                    >
                      <Text style={[styles.dayChipText, form.days.includes(day) && styles.dayChipTextActive]}>
                        {day.slice(0, 3)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>Start Time</Text>
                  <TextInput
                    style={styles.formInput}
                    value={form.startTime}
                    onChangeText={(t) => setForm({ ...form, startTime: t })}
                    placeholder="10:00"
                    placeholderTextColor={Colors.text.muted}
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>End Time</Text>
                  <TextInput
                    style={styles.formInput}
                    value={form.endTime}
                    onChangeText={(t) => setForm({ ...form, endTime: t })}
                    placeholder="11:00"
                    placeholderTextColor={Colors.text.muted}
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Monthly Fee (₹)</Text>
                <TextInput
                  style={styles.formInput}
                  value={form.monthlyFee}
                  onChangeText={(t) => setForm({ ...form, monthlyFee: t })}
                  placeholder="2000"
                  placeholderTextColor={Colors.text.muted}
                  keyboardType="number-pad"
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
                  <Text style={styles.saveBtnText}>{editingClass ? "Update" : "Create"}</Text>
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
  classCard: { backgroundColor: Colors.background.card, borderRadius: 16, padding: 16, marginBottom: 12 },
  classHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  classIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: "rgba(245, 158, 11, 0.15)", justifyContent: "center", alignItems: "center" },
  classInfo: { flex: 1, marginLeft: 12 },
  className: { color: Colors.text.primary, fontSize: 16, fontWeight: "600" },
  classInstructor: { color: Colors.text.muted, fontSize: 13, marginTop: 2 },
  statusBadge: { backgroundColor: "rgba(34, 197, 94, 0.15)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusBadgeInactive: { backgroundColor: "rgba(239, 68, 68, 0.15)" },
  statusText: { color: "#22C55E", fontSize: 12, fontWeight: "500" },
  statusTextInactive: { color: "#EF4444" },
  classDetails: { flexDirection: "row", gap: 20, marginBottom: 12 },
  detailItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  detailText: { color: Colors.text.muted, fontSize: 13 },
  classActions: { flexDirection: "row", justifyContent: "flex-end", gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.05)" },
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
  optionsScroll: { marginBottom: 8 },
  optionChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: Colors.background.light, marginRight: 8 },
  optionChipActive: { backgroundColor: "#F59E0B" },
  optionChipText: { color: Colors.text.muted, fontSize: 14, fontWeight: "500" },
  optionChipTextActive: { color: "#fff" },
  daysContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  dayChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.background.light },
  dayChipActive: { backgroundColor: "#F59E0B" },
  dayChipText: { color: Colors.text.muted, fontSize: 13, fontWeight: "500" },
  dayChipTextActive: { color: "#fff" },
  cancelBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: Colors.background.light, alignItems: "center" },
  cancelBtnText: { color: Colors.text.primary, fontSize: 15, fontWeight: "500" },
  saveBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: "#F59E0B", alignItems: "center" },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
