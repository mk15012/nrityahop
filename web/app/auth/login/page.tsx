"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, ArrowRight, Sparkles, AlertCircle } from "lucide-react";

type UserRole = "student" | "instructor" | "admin";

const roleConfig = {
  student: {
    label: "Student",
    icon: "🎓",
    description: "Access your classes, attendance & payments",
    gradient: "from-blue-500 to-cyan-500",
  },
  instructor: {
    label: "Instructor",
    icon: "👨‍🏫",
    description: "Manage classes, students & schedules",
    gradient: "from-purple-500 to-pink-500",
  },
  admin: {
    label: "Admin",
    icon: "⚡",
    description: "Full access to studio management",
    gradient: "from-amber-500 to-orange-500",
  },
};

export default function LoginPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserRole>("student");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      // Store token and user data
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Redirect based on role from server
      const role = data.user.role.toLowerCase();
      const redirectMap: Record<string, string> = {
        student: "/student-portal",
        instructor: "/instructor-portal",
        admin: "/admin",
      };

      router.push(redirectMap[role] || "/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Decorative */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Background Image */}
        <Image
          src="https://images.unsplash.com/photo-1604503468506-a8da13d82791?q=80&w=1200&auto=format&fit=crop"
          alt="Dancer"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background/90 via-background/70 to-primary-400/30" />

        {/* Content Overlay */}
        <div className="relative z-10 flex flex-col justify-between p-12">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary-400 flex items-center justify-center">
              <span className="text-background font-bold text-2xl">न</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-serif">
                <span className="text-white">Nritya</span>{" "}
                <span className="text-primary-400">Hop</span>
              </span>
              <span className="text-xs text-white/60 tracking-widest uppercase">
                Dance Studio
              </span>
            </div>
          </Link>

          {/* Quote */}
          <div className="max-w-md">
            <blockquote className="text-3xl font-serif text-white leading-relaxed mb-6">
              &ldquo;Dance is the hidden language of the soul&rdquo;
            </blockquote>
            <p className="text-white/60">— Martha Graham</p>
          </div>

          {/* Stats */}
          <div className="flex gap-12">
            {[
              { value: "500+", label: "Students" },
              { value: "10+", label: "Dance Forms" },
              { value: "5+", label: "Years" },
            ].map((stat, index) => (
              <div key={index}>
                <div className="text-3xl font-serif text-primary-400">{stat.value}</div>
                <div className="text-white/50 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-1/4 right-12 w-64 h-64 bg-primary-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-12 w-48 h-48 bg-accent-gold/20 rounded-full blur-3xl" />
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-primary-400 flex items-center justify-center">
                <span className="text-background font-bold text-xl">न</span>
              </div>
              <span className="text-xl font-serif">
                <span className="text-white">Nritya</span>{" "}
                <span className="text-primary-400">Hop</span>
              </span>
            </Link>
          </div>

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-serif text-white mb-2">Welcome Back</h1>
            <p className="text-white/60">Sign in to continue your dance journey</p>
          </div>

          {/* Role Selection */}
          <div className="mb-8">
            <p className="text-white/60 text-sm mb-3 text-center">I am a...</p>
            <div className="grid grid-cols-3 gap-3">
              {(Object.keys(roleConfig) as UserRole[]).map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`p-4 rounded-xl border text-center transition-all ${
                    selectedRole === role
                      ? "border-primary-400 bg-primary-400/10"
                      : "border-white/10 hover:border-white/20 bg-background-card"
                  }`}
                >
                  <div className="text-2xl mb-2">{roleConfig[role].icon}</div>
                  <div
                    className={`text-sm font-medium ${
                      selectedRole === role ? "text-primary-400" : "text-white/70"
                    }`}
                  >
                    {roleConfig[role].label}
                  </div>
                </button>
              ))}
            </div>
            <p className="text-white/40 text-xs text-center mt-3">
              {roleConfig[selectedRole].description}
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-white/80 text-sm mb-2">Email Address</label>
              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
                  size={18}
                />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Enter your email"
                  required
                  className="w-full pl-12 pr-4 py-3.5 bg-background-card border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-white/80 text-sm mb-2">Password</label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
                  size={18}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter your password"
                  required
                  className="w-full pl-12 pr-12 py-3.5 bg-background-card border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.remember}
                  onChange={(e) => setFormData({ ...formData, remember: e.target.checked })}
                  className="w-4 h-4 rounded border-white/20 bg-background-card text-primary-400 focus:ring-primary-400 focus:ring-offset-0"
                />
                <span className="text-white/60 text-sm">Remember me</span>
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-primary-400 text-sm hover:text-primary-300"
              >
                Forgot password?
              </Link>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-primary-400 text-background font-semibold rounded-xl hover:bg-primary-300 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-8">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-white/40 text-sm">or continue with</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Social Login */}
          <div className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-3 py-3 border border-white/10 rounded-xl hover:bg-white/5 transition-colors">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  className="text-white/70"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  className="text-white/70"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  className="text-white/70"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  className="text-white/70"
                />
              </svg>
              <span className="text-white/70 text-sm">Google</span>
            </button>
            <button className="flex items-center justify-center gap-3 py-3 border border-white/10 rounded-xl hover:bg-white/5 transition-colors">
              <Sparkles size={18} className="text-white/70" />
              <span className="text-white/70 text-sm">Phone OTP</span>
            </button>
          </div>

          {/* Sign Up Link */}
          <p className="text-center mt-8 text-white/60">
            Don&apos;t have an account?{" "}
            <Link href="/auth/register" className="text-primary-400 hover:text-primary-300">
              Sign up
            </Link>
          </p>

          {/* Test Credentials */}
          <div className="mt-6 p-4 bg-primary-400/10 border border-primary-400/20 rounded-xl text-sm">
            <p className="text-primary-400 font-medium mb-2">Test Credentials:</p>
            <div className="text-white/60 space-y-1">
              <p>Admin: admin@nrityahop.com / admin123</p>
              <p>Instructor: rupesh@nrityahop.com / instructor123</p>
              <p>Student: priya@example.com / student123</p>
            </div>
          </div>

          {/* Back to Home */}
          <Link
            href="/"
            className="flex items-center justify-center gap-2 mt-6 text-white/40 hover:text-white/60 text-sm"
          >
            ← Back to website
          </Link>
        </motion.div>
      </div>
    </div>
  );
}

