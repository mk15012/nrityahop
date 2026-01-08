"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Clock, MessageCircle, Send } from "lucide-react";
import { showSuccess, showErrorToast } from "@/lib/alerts";

function ContactContent() {
  const searchParams = useSearchParams();
  const classFromUrl = searchParams.get("class");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: classFromUrl ? `Free Trial - ${classFromUrl}` : "",
    message: classFromUrl ? `Hi, I'm interested in booking a free trial class for ${classFromUrl}. Please let me know the available timings.` : "",
  });

  // Update form if URL param changes
  useEffect(() => {
    if (classFromUrl) {
      setFormData(prev => ({
        ...prev,
        subject: `Free Trial - ${classFromUrl}`,
        message: `Hi, I'm interested in booking a free trial class for ${classFromUrl}. Please let me know the available timings.`,
      }));
    }
  }, [classFromUrl]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("http://localhost:5000/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to submit inquiry");
      }

      setSubmitted(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
      
      // Show success modal
      showSuccess(
        "Message Sent! 🎉",
        "Thank you for reaching out! We'll get back to you within 24-48 hours."
      );
    } catch (error) {
      console.error("Submit error:", error);
      showErrorToast("Failed to submit. Please try again.");
    } finally {
      setIsSubmitting(false);
    }

    // Reset success message after 5 seconds
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <>
      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-background-light to-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="section-label">Get In Touch</span>
            <h1 className="text-5xl md:text-6xl font-serif mb-6">
              Contact <span className="text-primary-400 italic">Us</span>
            </h1>
            <p className="text-white/60 text-lg">
              Have questions? We&apos;d love to hear from you. Send us a message
              and we&apos;ll respond as soon as possible.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="pb-20 bg-background">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left - Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              {/* Call Us */}
              <div className="card p-6 flex items-start gap-4 hover:border-primary-400/30 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-primary-400/10 flex items-center justify-center flex-shrink-0">
                  <Phone className="text-primary-400" size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-serif text-white mb-1">Call Us</h3>
                  <a
                    href="tel:+917977580785"
                    className="text-white/60 hover:text-primary-400 transition-colors"
                  >
                    +91 7977580785
                  </a>
                </div>
              </div>

              {/* Email Us */}
              <div className="card p-6 flex items-start gap-4 hover:border-primary-400/30 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-primary-400/10 flex items-center justify-center flex-shrink-0">
                  <Mail className="text-primary-400" size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-serif text-white mb-1">Email Us</h3>
                  <a
                    href="mailto:avisonu121203@gmail.com"
                    className="text-white/60 hover:text-primary-400 transition-colors"
                  >
                    avisonu121203@gmail.com
                  </a>
                </div>
              </div>

              {/* Visit Us */}
              <div className="card p-6 flex items-start gap-4 hover:border-primary-400/30 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-primary-400/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="text-primary-400" size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-serif text-white mb-1">Visit Us</h3>
                  <p className="text-white/60">1st floor, Hiranandani Maitri Park, Sabari Samriddhi, 105/106, near Ratna Departmental Store, opp. to Union Park, Mumbai, Maharashtra 400071</p>
                </div>
              </div>

              {/* Studio Hours */}
              <div className="card p-6 flex items-start gap-4 hover:border-primary-400/30 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-primary-400/10 flex items-center justify-center flex-shrink-0">
                  <Clock className="text-primary-400" size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-serif text-white mb-1">
                    Studio Hours
                  </h3>
                  <p className="text-white/60">Mon - Sat: 9:00 AM - 9:00 PM</p>
                  <p className="text-white/60">Sunday: 10:00 AM - 6:00 PM</p>
                </div>
              </div>

              {/* WhatsApp Button */}
              <a
                href="https://wa.me/917977580785"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full py-4 bg-primary-400 text-background font-semibold rounded-xl hover:bg-primary-300 transition-all"
              >
                <MessageCircle size={20} />
                Chat on WhatsApp
              </a>
            </motion.div>

            {/* Right - Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="card p-8"
            >
              <h2 className="text-2xl font-serif text-white mb-6">
                Send us a Message
              </h2>

              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12"
                >
                  <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-green-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-serif text-white mb-2">
                    Message Sent!
                  </h3>
                  <p className="text-white/60">
                    Thank you for reaching out. We&apos;ll get back to you soon.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Name & Email Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-white/80 text-sm mb-2">
                        Your Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your name"
                        required
                        className="w-full px-4 py-3 bg-background-light border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-white/80 text-sm mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        required
                        className="w-full px-4 py-3 bg-background-light border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Phone & Subject Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-white/80 text-sm mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Enter your phone"
                        className="w-full px-4 py-3 bg-background-light border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-white/80 text-sm mb-2">
                        Subject
                      </label>
                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder="What's this about?"
                        className="w-full px-4 py-3 bg-background-light border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-white/80 text-sm mb-2">
                      Message
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us more about your inquiry..."
                      required
                      rows={5}
                      className="w-full px-4 py-3 bg-background-light border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 transition-colors resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 w-full md:w-auto px-8 py-4 bg-primary-400 text-background font-semibold rounded-xl hover:bg-primary-300 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <svg
                          className="animate-spin w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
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
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={18} />
                        Send Message
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="pb-20 bg-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-serif text-white mb-4">
              Find <span className="text-primary-400 italic">Us</span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl overflow-hidden h-[400px] bg-background-card"
          >
            {/* Google Maps Embed Placeholder */}
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3770.123456789!2d72.8776!3d19.0760!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c9c000000001%3A0x1234567890abcdef!2sHiranandani%20Maitri%20Park%2C%20Chembur%2C%20Mumbai!5e0!3m2!1sen!2sin!4v1704297600000!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-500"
            />
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-background-light">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <span className="section-label">FAQ</span>
            <h2 className="text-4xl md:text-5xl font-serif mb-4">
              Common <span className="text-primary-400 italic">Questions</span>
            </h2>
          </motion.div>

          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                question: "How do I book a trial class?",
                answer:
                  "You can book a trial class by calling us, sending a WhatsApp message, or filling out the contact form above. We'll get back to you with available slots.",
              },
              {
                question: "What should I bring to my first class?",
                answer:
                  "Wear comfortable clothes that allow movement. Bring a water bottle and a small towel. For classical dance, you may need ghungroos (we can provide them initially).",
              },
              {
                question: "Do you offer private classes?",
                answer:
                  "Yes, we offer private one-on-one classes for those who prefer personalized attention. Contact us for pricing and availability.",
              },
              {
                question: "Can I switch between batches?",
                answer:
                  "Yes, you can switch batches based on availability. Just inform us in advance so we can accommodate your schedule.",
              },
            ].map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="card p-6"
              >
                <h3 className="text-lg font-medium text-white mb-2">
                  {faq.question}
                </h3>
                <p className="text-white/60">{faq.answer}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <ContactContent />
    </Suspense>
  );
}

