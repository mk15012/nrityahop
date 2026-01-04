"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Save, Bell, Lock, Globe, Palette, Mail, Phone, MapPin } from "lucide-react";
import AdminLayout from "../components/AdminLayout";
import { showSuccessToast } from "@/lib/alerts";

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    studioName: "Nritya Hop Dance Studio",
    email: "info@nrityahop.com",
    phone: "+917977580785",
    address: "Mumbai, Maharashtra, India",
    timezone: "Asia/Kolkata",
    currency: "INR",
    emailNotifications: true,
    smsNotifications: true,
    autoReminders: true,
  });

  const handleSave = () => {
    showSuccessToast("Settings saved successfully!");
  };

  return (
    <AdminLayout title="Settings" currentPath="/admin/settings">
      <div className="space-y-6 max-w-3xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-serif text-white">Settings</h1>
            <p className="text-white/60">Manage studio settings and preferences</p>
          </div>
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all"
          >
            <Save size={18} />
            Save Changes
          </button>
        </div>

        {/* Studio Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <h2 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
            <Globe size={20} className="text-primary-400" />
            Studio Information
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-white/60 text-sm mb-2">Studio Name</label>
              <input
                type="text"
                value={settings.studioName}
                onChange={(e) => setSettings({ ...settings, studioName: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-white/60 text-sm mb-2">Email</label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                />
              </div>
              <div>
                <label className="block text-white/60 text-sm mb-2">Phone</label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                />
              </div>
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">Address</label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
              />
            </div>
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-6"
        >
          <h2 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
            <Bell size={20} className="text-primary-400" />
            Notifications
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Email Notifications</p>
                <p className="text-white/40 text-sm">Receive updates via email</p>
              </div>
              <button
                onClick={() => setSettings({ ...settings, emailNotifications: !settings.emailNotifications })}
                className={`w-12 h-6 rounded-full transition-all ${
                  settings.emailNotifications ? "bg-primary-400" : "bg-background-light"
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow transition-all ${
                  settings.emailNotifications ? "translate-x-6" : "translate-x-0.5"
                }`} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">SMS Notifications</p>
                <p className="text-white/40 text-sm">Receive updates via SMS</p>
              </div>
              <button
                onClick={() => setSettings({ ...settings, smsNotifications: !settings.smsNotifications })}
                className={`w-12 h-6 rounded-full transition-all ${
                  settings.smsNotifications ? "bg-primary-400" : "bg-background-light"
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow transition-all ${
                  settings.smsNotifications ? "translate-x-6" : "translate-x-0.5"
                }`} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Auto Payment Reminders</p>
                <p className="text-white/40 text-sm">Send automatic reminders for due payments</p>
              </div>
              <button
                onClick={() => setSettings({ ...settings, autoReminders: !settings.autoReminders })}
                className={`w-12 h-6 rounded-full transition-all ${
                  settings.autoReminders ? "bg-primary-400" : "bg-background-light"
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow transition-all ${
                  settings.autoReminders ? "translate-x-6" : "translate-x-0.5"
                }`} />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Regional Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6"
        >
          <h2 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
            <Palette size={20} className="text-primary-400" />
            Regional Settings
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-white/60 text-sm mb-2">Timezone</label>
              <select
                value={settings.timezone}
                onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
            <div>
              <label className="block text-white/60 text-sm mb-2">Currency</label>
              <select
                value={settings.currency}
                onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                className="w-full px-4 py-2.5 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}

