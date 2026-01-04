"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Mail, Phone, BookOpen, Award, Calendar, Save, Camera } from "lucide-react";
import InstructorLayout from "../components/InstructorLayout";
import { showSuccessToast } from "@/lib/alerts";

export default function InstructorProfilePage() {
  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bio: "",
    experience: 10,
    specializations: ["Kathak", "Bollywood", "Semi-Classical"],
  });

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      const user = JSON.parse(userData);
      setProfile({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "+917977580785",
        bio: "Passionate dance instructor with over 10 years of experience in classical and contemporary dance forms. Dedicated to nurturing talent and spreading the joy of dance.",
        experience: 10,
        specializations: ["Kathak", "Bollywood", "Semi-Classical"],
      });
    }
  }, []);

  const handleSave = () => {
    showSuccessToast("Profile updated successfully!");
  };

  return (
    <InstructorLayout title="Profile" currentPath="/instructor-portal/profile">
      <div className="space-y-6 max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-serif text-white">My Profile</h1>
            <p className="text-white/60">Manage your instructor profile</p>
          </div>
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2.5 bg-purple-500 text-white font-medium rounded-xl hover:bg-purple-400 transition-all"
          >
            <Save size={18} />
            Save Changes
          </button>
        </div>

        {/* Profile Picture & Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="relative">
              <div className="w-28 h-28 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white text-4xl font-bold">
                {profile.firstName[0]}{profile.lastName[0]}
              </div>
              <button className="absolute bottom-0 right-0 w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center hover:bg-purple-400 transition-all">
                <Camera size={14} className="text-white" />
              </button>
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-medium text-white mb-1">{profile.firstName} {profile.lastName}</h3>
              <p className="text-purple-400 mb-4">Senior Dance Instructor</p>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 bg-background-light rounded-xl text-center">
                  <p className="text-2xl font-serif text-white">{profile.experience}</p>
                  <p className="text-white/40 text-xs">Years Exp</p>
                </div>
                <div className="p-3 bg-background-light rounded-xl text-center">
                  <p className="text-2xl font-serif text-white">4</p>
                  <p className="text-white/40 text-xs">Classes</p>
                </div>
                <div className="p-3 bg-background-light rounded-xl text-center">
                  <p className="text-2xl font-serif text-white">45</p>
                  <p className="text-white/40 text-xs">Students</p>
                </div>
              </div>
            </div>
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
            <User size={20} className="text-purple-400" />
            Personal Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-white/60 text-sm mb-2">First Name</label>
              <input
                type="text"
                value={profile.firstName}
                onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-purple-400"
              />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">Last Name</label>
              <input
                type="text"
                value={profile.lastName}
                onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-purple-400"
              />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">Email</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-purple-400"
              />
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">Phone</label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-purple-400"
              />
            </div>
          </div>
        </motion.div>

        {/* Bio */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6"
        >
          <h2 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
            <BookOpen size={20} className="text-purple-400" />
            Bio
          </h2>
          <textarea
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            rows={4}
            className="w-full px-4 py-3 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-purple-400 resize-none"
            placeholder="Tell students about yourself..."
          />
        </motion.div>

        {/* Specializations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-6"
        >
          <h2 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
            <Award size={20} className="text-purple-400" />
            Specializations
          </h2>
          <div className="flex flex-wrap gap-2">
            {profile.specializations.map((spec, index) => (
              <span key={index} className="px-4 py-2 bg-purple-500/10 text-purple-400 rounded-full text-sm font-medium">
                {spec}
              </span>
            ))}
            <button className="px-4 py-2 border border-dashed border-white/20 text-white/40 rounded-full text-sm hover:border-purple-400 hover:text-purple-400 transition-all">
              + Add More
            </button>
          </div>
        </motion.div>
      </div>
    </InstructorLayout>
  );
}

