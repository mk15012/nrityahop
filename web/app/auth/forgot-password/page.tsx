"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Mail, ArrowLeft, Check, AlertCircle } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // In a real app, this would call the backend API
      // For now, we'll simulate success after a delay
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      // Simulated API call - in production, uncomment this:
      // const response = await fetch("http://localhost:5000/api/auth/forgot-password", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ email }),
      // });
      // if (!response.ok) throw new Error("Failed to send reset email");
      
      setSuccess(true);
    } catch (err) {
      console.error("Forgot password error:", err);
      setError("Failed to send reset email. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/classes", label: "Classes" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Decorative */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <Image
          src="/images/hero/hero-1.jpg"
          alt="Dancer"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background/90 via-background/70 to-primary-400/30" />

        <div className="relative z-10 flex flex-col justify-between p-12">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/images/logo.png"
              alt="Nritya Hop"
              width={48}
              height={48}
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
              { value: "2500+", label: "Students" },
              { value: "5000+", label: "Sessions" },
              { value: "7+", label: "Years" },
            ].map((stat, index) => (
              <div key={index}>
                <div className="text-3xl font-serif text-primary-400">{stat.value}</div>
                <div className="text-white/50 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex flex-col bg-background">
        {/* Top Nav Links */}
        <div className="flex items-center justify-end px-8 py-4 border-b border-white/5">
          <nav className="flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-white/60 hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/auth/login"
              className="px-4 py-2 text-sm text-primary-400 border border-primary-400/30 rounded-lg hover:bg-primary-400/10 transition-colors"
            >
              Sign In
            </Link>
          </nav>
        </div>

        {/* Form Content */}
        <div className="flex-1 flex items-center justify-center p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
          >
            {success ? (
              <div className="text-center">
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check size={40} className="text-green-400" />
                </div>
                <h1 className="text-3xl font-serif text-white mb-4">Check Your Email</h1>
                <p className="text-white/60 mb-8">
                  We&apos;ve sent a password reset link to <span className="text-white">{email}</span>. 
                  Please check your inbox and follow the instructions.
                </p>
                <Link
                  href="/auth/login"
                  className="inline-flex items-center gap-2 text-primary-400 hover:text-primary-300"
                >
                  <ArrowLeft size={18} />
                  Back to Sign In
                </Link>
              </div>
            ) : (
              <>
                <div className="text-center mb-8">
                  <h1 className="text-3xl font-serif text-white mb-2">Forgot Password?</h1>
                  <p className="text-white/60">
                    No worries! Enter your email and we&apos;ll send you reset instructions.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                      <AlertCircle size={18} />
                      {error}
                    </div>
                  )}

                  <div>
                    <label className="block text-white/80 text-sm mb-2">Email Address</label>
                    <div className="relative">
                      <Mail
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
                        size={18}
                      />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        required
                        className="w-full pl-12 pr-4 py-3.5 bg-background-card border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-4 bg-primary-400 text-background font-semibold rounded-xl hover:bg-primary-300 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Sending...
                      </>
                    ) : (
                      "Send Reset Link"
                    )}
                  </button>
                </form>

                <div className="mt-8 text-center">
                  <Link
                    href="/auth/login"
                    className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors"
                  >
                    <ArrowLeft size={18} />
                    Back to Sign In
                  </Link>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

