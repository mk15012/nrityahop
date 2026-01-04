"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Eye, EyeOff, Mail, Lock, User, Phone, ArrowRight, CheckCircle2 } from "lucide-react";

const danceInterests = [
  "Kathak",
  "Hip-Hop",
  "Bollywood",
  "Zumba",
  "Bharatanatyam",
  "Kids Dance",
  "Semi-Classical",
  "Gymnastics",
];

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    interests: [] as string[],
    agreeTerms: false,
  });

  const toggleInterest = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    window.location.href = "/student-portal";
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Decorative */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Background Image */}
        <Image
          src="/images/hero/hero-3.jpg"
          alt="Dancers"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background/90 via-background/70 to-primary-400/30" />

        {/* Content Overlay */}
        <div className="relative z-10 flex flex-col justify-between p-12">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/images/logo.png"
              alt="Nritya Hop"
              width={56}
              height={56}
              className="rounded-full"
            />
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

          {/* Benefits */}
          <div className="max-w-sm">
            <h2 className="text-2xl font-serif text-white mb-6">
              Join Our Dance Family
            </h2>
            <ul className="space-y-4">
              {[
                "Access to 10+ dance styles",
                "Flexible batch timings",
                "Track your progress",
                "Exclusive workshop access",
                "Performance opportunities",
              ].map((benefit, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3 text-white/80"
                >
                  <CheckCircle2 size={18} className="text-primary-400" />
                  {benefit}
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Testimonial */}
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 max-w-sm">
            <p className="text-white/80 italic mb-4">
              &ldquo;Joining Nritya Hop was the best decision. The instructors are amazing
              and I&apos;ve grown so much as a dancer!&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-400/20 flex items-center justify-center text-primary-400 font-serif">
                P
              </div>
              <div>
                <p className="text-white text-sm font-medium">Priya Sharma</p>
                <p className="text-white/50 text-xs">Kathak Student</p>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-1/3 right-0 w-72 h-72 bg-primary-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-0 w-56 h-56 bg-accent-gold/20 rounded-full blur-3xl" />
      </div>

      {/* Right Side - Registration Form */}
      <div className="w-full lg:w-1/2 flex flex-col bg-background">
        {/* Top Nav Links */}
        <div className="flex items-center justify-end px-8 py-4 border-b border-white/5">
          <nav className="flex items-center gap-6">
            <Link href="/" className="text-sm text-white/60 hover:text-white transition-colors">Home</Link>
            <Link href="/about" className="text-sm text-white/60 hover:text-white transition-colors">About</Link>
            <Link href="/classes" className="text-sm text-white/60 hover:text-white transition-colors">Classes</Link>
            <Link href="/contact" className="text-sm text-white/60 hover:text-white transition-colors">Contact</Link>
            <Link
              href="/auth/login"
              className="px-4 py-2 text-sm text-primary-400 border border-primary-400/30 rounded-lg hover:bg-primary-400/10 transition-colors"
            >
              Sign In
            </Link>
          </nav>
        </div>

        {/* Form Container */}
        <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
          >
            {/* Progress Steps */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`flex items-center ${s < 3 ? "flex-1" : ""}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                    step >= s
                      ? "bg-primary-400 text-background"
                      : "bg-white/10 text-white/40"
                  }`}
                >
                  {step > s ? <CheckCircle2 size={16} /> : s}
                </div>
                {s < 3 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 transition-all ${
                      step > s ? "bg-primary-400" : "bg-white/10"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-serif text-white mb-2">
              {step === 1 && "Create Account"}
              {step === 2 && "Choose Your Interests"}
              {step === 3 && "Almost There!"}
            </h1>
            <p className="text-white/60">
              {step === 1 && "Start your dance journey with us"}
              {step === 2 && "Help us personalize your experience"}
              {step === 3 && "Set your password to complete"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-5"
              >
                <div>
                  <label className="block text-white/80 text-sm mb-2">Full Name</label>
                  <div className="relative">
                    <User
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
                      size={18}
                    />
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter your full name"
                      required
                      className="w-full pl-12 pr-4 py-3.5 bg-background-card border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 transition-colors"
                    />
                  </div>
                </div>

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

                <div>
                  <label className="block text-white/80 text-sm mb-2">Phone Number</label>
                  <div className="relative">
                    <Phone
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
                      size={18}
                    />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      required
                      className="w-full pl-12 pr-4 py-3.5 bg-background-card border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 transition-colors"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Interests */}
            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-5"
              >
                <p className="text-white/60 text-sm text-center mb-4">
                  Select the dance forms you&apos;re interested in
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {danceInterests.map((interest) => (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        formData.interests.includes(interest)
                          ? "border-primary-400 bg-primary-400/10"
                          : "border-white/10 hover:border-white/20 bg-background-card"
                      }`}
                    >
                      <span
                        className={`text-sm font-medium ${
                          formData.interests.includes(interest)
                            ? "text-primary-400"
                            : "text-white/70"
                        }`}
                      >
                        {interest}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="text-white/40 text-xs text-center">
                  You can change these later from your profile
                </p>
              </motion.div>
            )}

            {/* Step 3: Password */}
            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-5"
              >
                <div>
                  <label className="block text-white/80 text-sm mb-2">Create Password</label>
                  <div className="relative">
                    <Lock
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
                      size={18}
                    />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Create a strong password"
                      required
                      minLength={8}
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

                <div>
                  <label className="block text-white/80 text-sm mb-2">Confirm Password</label>
                  <div className="relative">
                    <Lock
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
                      size={18}
                    />
                    <input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        setFormData({ ...formData, confirmPassword: e.target.value })
                      }
                      placeholder="Confirm your password"
                      required
                      className="w-full pl-12 pr-4 py-3.5 bg-background-card border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 transition-colors"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.agreeTerms}
                    onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                    required
                    className="w-5 h-5 mt-0.5 rounded border-white/20 bg-background-card text-primary-400 focus:ring-primary-400 focus:ring-offset-0"
                  />
                  <span className="text-white/60 text-sm">
                    I agree to the{" "}
                    <Link href="/terms" className="text-primary-400 hover:underline">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="text-primary-400 hover:underline">
                      Privacy Policy
                    </Link>
                  </span>
                </label>
              </motion.div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 pt-4">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="flex-1 py-4 border border-white/10 text-white/70 font-medium rounded-xl hover:bg-white/5 transition-colors"
                >
                  Back
                </button>
              )}
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 py-4 bg-primary-400 text-background font-semibold rounded-xl hover:bg-primary-300 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
                    Creating Account...
                  </>
                ) : step === 3 ? (
                  <>
                    Create Account
                    <ArrowRight size={18} />
                  </>
                ) : (
                  <>
                    Continue
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Sign In Link */}
            <p className="text-center mt-8 text-white/60">
              Already have an account?{" "}
              <Link href="/auth/login" className="text-primary-400 hover:text-primary-300">
                Sign in
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

