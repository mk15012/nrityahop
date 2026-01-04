"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Mail, Phone, MapPin, Calendar, Save, Camera, Loader2 } from "lucide-react";
import StudentLayout from "../components/StudentLayout";
import { showSuccessToast, showErrorToast } from "@/lib/alerts";

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    address: "",
    emergencyContact: "",
    emergencyPhone: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [originalProfile, setOriginalProfile] = useState(profile);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    
    if (userData) {
      const user = JSON.parse(userData);
      const initialProfile = {
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        dateOfBirth: user.dateOfBirth || "",
        address: user.address || "",
        emergencyContact: user.emergencyContact || "",
        emergencyPhone: user.emergencyPhone || "",
      };
      setProfile(initialProfile);
      setOriginalProfile(initialProfile);
    }

    // Fetch latest profile from API
    if (token) {
      fetch("http://localhost:5000/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.user) {
            const student = data.user.student;
            const updatedProfile = {
              firstName: data.user.firstName || "",
              lastName: data.user.lastName || "",
              email: data.user.email || "",
              phone: data.user.phone || "",
              dateOfBirth: data.user.dateOfBirth ? new Date(data.user.dateOfBirth).toISOString().split("T")[0] : "",
              address: data.user.address || "",
              emergencyContact: student?.emergencyContact || "",
              emergencyPhone: student?.emergencyContactPhone || "",
            };
            setProfile(updatedProfile);
            setOriginalProfile(updatedProfile);
          }
        })
        .catch(console.error);
    }
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    
    try {
      const token = localStorage.getItem("token");
      
      const response = await fetch("http://localhost:5000/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profile),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update profile");
      }

      // Update localStorage with new user data
      const userData = localStorage.getItem("user");
      if (userData) {
        const user = JSON.parse(userData);
        const updatedUser = {
          ...user,
          firstName: profile.firstName,
          lastName: profile.lastName,
          phone: profile.phone,
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
      }

      setOriginalProfile(profile);
      showSuccessToast("Profile updated successfully!");
    } catch (error: any) {
      console.error("Update error:", error);
      showErrorToast(error.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const hasChanges = JSON.stringify(profile) !== JSON.stringify(originalProfile);

  return (
    <StudentLayout title="Profile" currentPath="/student-portal/profile">
      <div className="space-y-6 max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-serif text-white">My Profile</h1>
            <p className="text-white/60">Manage your personal information</p>
          </div>
          <button 
            onClick={handleSave}
            disabled={isSaving || !hasChanges}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Changes
              </>
            )}
          </button>
        </div>

        {/* Profile Picture */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6 flex items-center gap-6"
        >
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-3xl font-bold">
              {profile.firstName[0]}{profile.lastName[0]}
            </div>
            <button className="absolute bottom-0 right-0 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center hover:bg-blue-400 transition-all">
              <Camera size={14} className="text-white" />
            </button>
          </div>
          <div>
            <h3 className="text-xl font-medium text-white">{profile.firstName} {profile.lastName}</h3>
            <p className="text-blue-400">Student</p>
            <p className="text-white/40 text-sm mt-1">Member since January 2024</p>
          </div>
        </motion.div>

        {/* Personal Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-6"
        >
          <h2 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
            <User size={20} className="text-blue-400" />
            Personal Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-white/60 text-sm mb-2">First Name</label>
              <input
                type="text"
                value={profile.firstName}
                onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">Last Name</label>
              <input
                type="text"
                value={profile.lastName}
                onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">Email</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">Phone</label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">Date of Birth</label>
              <input
                type="date"
                value={profile.dateOfBirth}
                onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">Address</label>
              <input
                type="text"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>
        </motion.div>

        {/* Emergency Contact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6"
        >
          <h2 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
            <Phone size={20} className="text-blue-400" />
            Emergency Contact
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-white/60 text-sm mb-2">Contact Name</label>
              <input
                type="text"
                value={profile.emergencyContact}
                onChange={(e) => setProfile({ ...profile, emergencyContact: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">Contact Phone</label>
              <input
                type="text"
                value={profile.emergencyPhone}
                onChange={(e) => setProfile({ ...profile, emergencyPhone: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </StudentLayout>
  );
}

