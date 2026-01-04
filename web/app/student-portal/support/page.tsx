"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  MessageCircle, 
  Phone, 
  Mail, 
  Clock, 
  Send,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Calendar,
  CreditCard,
  BookOpen
} from "lucide-react";
import StudentLayout from "../components/StudentLayout";
import { showSuccessToast, showErrorToast } from "@/lib/alerts";

const faqs = [
  {
    id: 1,
    category: "Classes",
    icon: BookOpen,
    question: "How do I enroll in a new class?",
    answer: "Go to 'Explore Classes' from the sidebar, browse available classes, and click 'Enroll Now' on the class you want to join. You'll receive a confirmation once enrolled."
  },
  {
    id: 2,
    category: "Classes",
    icon: BookOpen,
    question: "Can I switch to a different batch?",
    answer: "Yes! Contact support with your current batch details and preferred new timing. We'll check availability and help you switch."
  },
  {
    id: 3,
    category: "Schedule",
    icon: Calendar,
    question: "What if I miss a class?",
    answer: "You can request a makeup class through this support form. We allow up to 2 makeup classes per month, subject to batch availability."
  },
  {
    id: 4,
    category: "Payments",
    icon: CreditCard,
    question: "What payment methods are accepted?",
    answer: "We accept UPI, credit/debit cards, net banking, and cash payments at the studio. Monthly fees are due by the 5th of each month."
  },
  {
    id: 5,
    category: "Payments",
    icon: CreditCard,
    question: "How do I get a fee receipt?",
    answer: "Receipts are automatically sent to your registered email after each payment. You can also download them from the Payments section."
  },
];

export default function SupportPage() {
  const [formData, setFormData] = useState({
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.subject || !formData.message) {
      showErrorToast("Please fill in all fields");
      return;
    }
    
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    showSuccessToast("Message sent! We'll respond within 24 hours.");
    setFormData({ subject: "", message: "" });
    setIsSubmitting(false);
  };

  const openWhatsApp = () => {
    window.open("https://wa.me/917977580785?text=Hi, I need help with my dance classes at Nritya Hop.", "_blank");
  };

  return (
    <StudentLayout title="Support" currentPath="/student-portal/support">
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-serif text-white">Help & Support</h1>
          <p className="text-white/60">Get help with your classes, payments, or any questions</p>
        </div>

        {/* Quick Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={openWhatsApp}
            className="card p-5 text-left hover:border-green-500/50 transition-colors group"
          >
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center mb-4 group-hover:bg-green-500/30 transition-colors">
              <MessageCircle className="text-green-400" size={24} />
            </div>
            <h3 className="text-white font-medium mb-1">WhatsApp</h3>
            <p className="text-white/60 text-sm">Quick responses</p>
            <p className="text-green-400 text-sm mt-2">Chat Now →</p>
          </motion.button>

          <motion.a
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            href="tel:+917977580785"
            className="card p-5 text-left hover:border-blue-500/50 transition-colors group"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-4 group-hover:bg-blue-500/30 transition-colors">
              <Phone className="text-blue-400" size={24} />
            </div>
            <h3 className="text-white font-medium mb-1">Call Us</h3>
            <p className="text-white/60 text-sm">+91 79775 80785</p>
            <p className="text-blue-400 text-sm mt-2">Call Now →</p>
          </motion.a>

          <motion.a
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            href="mailto:info@nrityahop.com"
            className="card p-5 text-left hover:border-primary-400/50 transition-colors group"
          >
            <div className="w-12 h-12 rounded-xl bg-primary-400/20 flex items-center justify-center mb-4 group-hover:bg-primary-400/30 transition-colors">
              <Mail className="text-primary-400" size={24} />
            </div>
            <h3 className="text-white font-medium mb-1">Email</h3>
            <p className="text-white/60 text-sm">info@nrityahop.com</p>
            <p className="text-primary-400 text-sm mt-2">Send Email →</p>
          </motion.a>
        </div>

        {/* Support Hours */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-4 flex items-center gap-4"
        >
          <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
            <Clock size={20} className="text-white/60" />
          </div>
          <div>
            <p className="text-white font-medium">Support Hours</p>
            <p className="text-white/60 text-sm">Monday - Saturday: 9:00 AM - 8:00 PM | Sunday: 10:00 AM - 2:00 PM</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Send Message Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card p-6"
          >
            <h2 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
              <Send size={20} className="text-primary-400" />
              Send a Message
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-white/60 text-sm mb-1 block">Subject</label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                >
                  <option value="">Select a topic...</option>
                  <option value="class-query">Class Related Query</option>
                  <option value="schedule-change">Schedule Change Request</option>
                  <option value="makeup-class">Makeup Class Request</option>
                  <option value="payment-issue">Payment Issue</option>
                  <option value="technical-issue">Technical Issue</option>
                  <option value="feedback">Feedback / Suggestion</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div>
                <label className="text-white/60 text-sm mb-1 block">Message</label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Describe your question or issue..."
                  rows={5}
                  className="w-full px-4 py-3 bg-background-light border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400 resize-none"
                />
              </div>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-primary-400 text-background font-medium rounded-xl hover:bg-primary-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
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
          </motion.div>

          {/* FAQs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card p-6"
          >
            <h2 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
              <HelpCircle size={20} className="text-primary-400" />
              Frequently Asked Questions
            </h2>
            
            <div className="space-y-3">
              {faqs.map((faq) => (
                <div 
                  key={faq.id}
                  className="border border-white/10 rounded-xl overflow-hidden"
                >
                  <button
                    onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                    className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <faq.icon size={16} className="text-primary-400 flex-shrink-0" />
                      <span className="text-white text-sm font-medium">{faq.question}</span>
                    </div>
                    {expandedFaq === faq.id ? (
                      <ChevronUp size={16} className="text-white/40 flex-shrink-0" />
                    ) : (
                      <ChevronDown size={16} className="text-white/40 flex-shrink-0" />
                    )}
                  </button>
                  {expandedFaq === faq.id && (
                    <div className="px-4 pb-4 pt-1">
                      <p className="text-white/60 text-sm pl-7">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </StudentLayout>
  );
}


