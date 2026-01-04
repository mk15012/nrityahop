import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator, TextInput, Alert, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors } from "@/constants/Colors";

const API_URL = "http://localhost:5000/api";

interface Studio {
  id: number;
  name: string;
  capacity: number;
  sizeSqFt: number;
  hourlyRate: number;
  amenities: string[];
  isAvailable: boolean;
}

interface StudioForm {
  name: string;
  capacity: string;
  sizeSqFt: string;
  hourlyRate: string;
  amenities: string;
}

const emptyForm: StudioForm = {
  name: "",
  capacity: "",
  sizeSqFt: "",
  hourlyRate: "",
  amenities: "",
};

export default function StudiosScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [studios, setStudios] = useState<Studio[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingStudio, setEditingStudio] = useState<Studio | null>(null);
  const [form, setForm] = useState<StudioForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchStudios = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/studios`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        const formattedStudios = (data.studios || []).map((s: any) => ({
          id: s.id,
          name: s.name,
          capacity: s.capacity,
          sizeSqFt: s.sizeSqFt,
          hourlyRate: s.hourlyRate,
          amenities: s.amenities ? (typeof s.amenities === "string" ? JSON.parse(s.amenities) : s.amenities) : [],
          isAvailable: s.isAvailable,
        }));
        setStudios(formattedStudios);
      }
    } catch (error) {
      console.error("Error fetching studios:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchStudios();
    }, [])
  );

  const openAddModal = () => {
    setEditingStudio(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (studio: Studio) => {
    setEditingStudio(studio);
    setForm({
      name: studio.name,
      capacity: String(studio.capacity),
      sizeSqFt: String(studio.sizeSqFt),
      hourlyRate: String(studio.hourlyRate),
      amenities: studio.amenities.join(", "),
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.capacity || !form.sizeSqFt || !form.hourlyRate) {
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    setSaving(true);
    try {
      const token = await AsyncStorage.getItem("token");
      const url = editingStudio
        ? `${API_URL}/studios/${editingStudio.id}`
        : `${API_URL}/studios`;
      
      const response = await fetch(url, {
        method: editingStudio ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name,
          capacity: parseInt(form.capacity),
          sizeSqFt: parseInt(form.sizeSqFt),
          hourlyRate: parseFloat(form.hourlyRate),
          amenities: form.amenities.split(",").map(a => a.trim()).filter(Boolean),
        }),
      });

      if (response.ok) {
        Alert.alert("Success", editingStudio ? "Studio updated" : "Studio created");
        setShowModal(false);
        fetchStudios();
      } else {
        Alert.alert("Error", "Failed to save studio");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to save studio");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    Alert.alert("Delete Studio", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem("token");
            const response = await fetch(`${API_URL}/studios/${id}`, {
              method: "DELETE",
              headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
              Alert.alert("Success", "Studio deleted");
              fetchStudios();
            }
          } catch (error) {
            Alert.alert("Error", "Failed to delete studio");
          }
        },
      },
    ]);
  };

  const toggleAvailability = async (studio: Studio) => {
    try {
      const token = await AsyncStorage.getItem("token");
      const response = await fetch(`${API_URL}/studios/${studio.id}/availability`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isAvailable: !studio.isAvailable }),
      });
      if (response.ok) {
        fetchStudios();
      }
    } catch (error) {
      Alert.alert("Error", "Failed to update availability");
    }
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
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Studios</Text>
            <Text style={styles.subtitle}>{studios.length} studios</Text>
          </View>
          <Pressable style={styles.addBtn} onPress={openAddModal}>
            <Ionicons name="add" size={24} color="#fff" />
          </Pressable>
        </View>

        {/* Studios List */}
        {studios.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="business-outline" size={48} color={Colors.text.muted} />
            <Text style={styles.emptyTitle}>No Studios</Text>
            <Text style={styles.emptyText}>Add your first studio</Text>
          </View>
        ) : (
          studios.map((studio) => (
            <View key={studio.id} style={styles.studioCard}>
              <View style={styles.studioHeader}>
                <View style={styles.studioIcon}>
                  <Ionicons name="business" size={24} color="#F59E0B" />
                </View>
                <View style={styles.studioInfo}>
                  <Text style={styles.studioName}>{studio.name}</Text>
                  <Text style={styles.studioDetails}>
                    {studio.capacity} people • {studio.sizeSqFt} sq ft
                  </Text>
                </View>
                <View style={[styles.statusBadge, !studio.isAvailable && styles.statusBadgeUnavailable]}>
                  <Text style={[styles.statusText, !studio.isAvailable && styles.statusTextUnavailable]}>
                    {studio.isAvailable ? "Available" : "Occupied"}
                  </Text>
                </View>
              </View>

              <View style={styles.studioMeta}>
                <Text style={styles.studioRate}>₹{studio.hourlyRate}/hr</Text>
                <View style={styles.amenitiesWrap}>
                  {studio.amenities.slice(0, 2).map((a, i) => (
                    <Text key={i} style={styles.amenityTag}>{a}</Text>
                  ))}
                </View>
              </View>

              <View style={styles.studioActions}>
                <Pressable style={styles.toggleBtn} onPress={() => toggleAvailability(studio)}>
                  <Ionicons 
                    name={studio.isAvailable ? "close-circle-outline" : "checkmark-circle-outline"} 
                    size={18} 
                    color={studio.isAvailable ? "#EF4444" : "#22C55E"} 
                  />
                  <Text style={[styles.toggleText, { color: studio.isAvailable ? "#EF4444" : "#22C55E" }]}>
                    {studio.isAvailable ? "Mark Occupied" : "Mark Available"}
                  </Text>
                </Pressable>
                <View style={styles.actionBtns}>
                  <Pressable style={styles.actionBtn} onPress={() => openEditModal(studio)}>
                    <Ionicons name="create-outline" size={18} color="#3B82F6" />
                  </Pressable>
                  <Pressable style={styles.actionBtnDanger} onPress={() => handleDelete(studio.id)}>
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </Pressable>
                </View>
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
              <Text style={styles.modalTitle}>{editingStudio ? "Edit Studio" : "Add Studio"}</Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={Colors.text.primary} />
              </Pressable>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Studio Name *</Text>
                <TextInput
                  style={styles.formInput}
                  value={form.name}
                  onChangeText={(t) => setForm({ ...form, name: t })}
                  placeholder="e.g., Studio A"
                  placeholderTextColor={Colors.text.muted}
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>Capacity *</Text>
                  <TextInput
                    style={styles.formInput}
                    value={form.capacity}
                    onChangeText={(t) => setForm({ ...form, capacity: t })}
                    placeholder="20"
                    placeholderTextColor={Colors.text.muted}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>Size (sq ft) *</Text>
                  <TextInput
                    style={styles.formInput}
                    value={form.sizeSqFt}
                    onChangeText={(t) => setForm({ ...form, sizeSqFt: t })}
                    placeholder="500"
                    placeholderTextColor={Colors.text.muted}
                    keyboardType="number-pad"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Hourly Rate (₹) *</Text>
                <TextInput
                  style={styles.formInput}
                  value={form.hourlyRate}
                  onChangeText={(t) => setForm({ ...form, hourlyRate: t })}
                  placeholder="500"
                  placeholderTextColor={Colors.text.muted}
                  keyboardType="decimal-pad"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Amenities (comma-separated)</Text>
                <TextInput
                  style={styles.formInput}
                  value={form.amenities}
                  onChangeText={(t) => setForm({ ...form, amenities: t })}
                  placeholder="Mirrors, Sound System, AC"
                  placeholderTextColor={Colors.text.muted}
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
                  <Text style={styles.saveBtnText}>{editingStudio ? "Update" : "Create"}</Text>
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
  header: { flexDirection: "row", alignItems: "center", marginBottom: 20, gap: 12 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.background.card, justifyContent: "center", alignItems: "center" },
  title: { color: Colors.text.primary, fontSize: 24, fontWeight: "700" },
  subtitle: { color: Colors.text.muted, fontSize: 14 },
  addBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: "#F59E0B", justifyContent: "center", alignItems: "center" },
  emptyCard: { backgroundColor: Colors.background.card, borderRadius: 20, padding: 48, alignItems: "center", gap: 12 },
  emptyTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: "600" },
  emptyText: { color: Colors.text.muted, fontSize: 14 },
  studioCard: { backgroundColor: Colors.background.card, borderRadius: 16, padding: 16, marginBottom: 12 },
  studioHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  studioIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: "rgba(245, 158, 11, 0.15)", justifyContent: "center", alignItems: "center" },
  studioInfo: { flex: 1, marginLeft: 12 },
  studioName: { color: Colors.text.primary, fontSize: 17, fontWeight: "600" },
  studioDetails: { color: Colors.text.muted, fontSize: 13, marginTop: 2 },
  statusBadge: { backgroundColor: "rgba(34, 197, 94, 0.15)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusBadgeUnavailable: { backgroundColor: "rgba(239, 68, 68, 0.15)" },
  statusText: { color: "#22C55E", fontSize: 12, fontWeight: "500" },
  statusTextUnavailable: { color: "#EF4444" },
  studioMeta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  studioRate: { color: "#F59E0B", fontSize: 16, fontWeight: "600" },
  amenitiesWrap: { flexDirection: "row", gap: 6 },
  amenityTag: { backgroundColor: "rgba(255,255,255,0.1)", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, color: Colors.text.muted, fontSize: 11 },
  studioActions: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.05)" },
  toggleBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  toggleText: { fontSize: 13, fontWeight: "500" },
  actionBtns: { flexDirection: "row", gap: 8 },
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

