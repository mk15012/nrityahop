"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Users,
  Music,
  Sparkles,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Phone,
  User,
  Mail,
  MessageSquare,
  Loader2,
  X,
} from "lucide-react";

// Amenities
const amenities = [
  { icon: Sparkles, name: "1500 sq ft Space", description: "Spacious dance floor" },
  { icon: Music, name: "Pro Sound System", description: "JBL speakers & mixer" },
  { icon: Users, name: "50+ Capacity", description: "For workshops & events" },
  { icon: CheckCircle2, name: "Full Mirrors", description: "Wall-to-wall mirrors" },
  { icon: Clock, name: "Flexible Hours", description: "7 AM - 10 PM available" },
  { icon: Calendar, name: "Easy Booking", description: "Online reservation" },
];

// Pricing tiers
const pricingTiers = [
  {
    name: "Hourly",
    price: "₹500",
    unit: "per hour",
    duration: 1,
    features: ["Minimum 2 hours", "Sound system included", "AC included"],
    popular: false,
  },
  {
    name: "Half Day",
    price: "₹2,000",
    unit: "4 hours",
    duration: 4,
    features: ["Best for workshops", "Sound system included", "AC included", "Changing room access"],
    popular: true,
  },
  {
    name: "Full Day",
    price: "₹3,500",
    unit: "8 hours",
    duration: 8,
    features: ["Best for events", "Sound system included", "AC included", "Changing room access", "Early access setup"],
    popular: false,
  },
];

interface BookedDate {
  date: string;
  slots: string[];
}

export default function StudioRentalPage() {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [selectedTier, setSelectedTier] = useState(pricingTiers[1]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookedDates, setBookedDates] = useState<BookedDate[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    purpose: "",
    notes: "",
  });

  const timeSlots = [
    { label: "Morning", time: "7:00 AM - 11:00 AM", value: "07:00" },
    { label: "Afternoon", time: "11:00 AM - 3:00 PM", value: "11:00" },
    { label: "Evening", time: "3:00 PM - 7:00 PM", value: "15:00" },
    { label: "Night", time: "7:00 PM - 10:00 PM", value: "19:00" },
  ];

  // Fetch booked dates from backend
  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/bookings/availability?type=STUDIO_RENTAL");
        if (response.ok) {
          const data = await response.json();
          setBookedDates(data.bookedDates || []);
        }
      } catch (error) {
        console.error("Error fetching availability:", error);
      }
    };
    fetchAvailability();
  }, []);

  // Generate calendar days
  const generateCalendarDays = () => {
    const days = [];
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Add empty days for alignment
    for (let i = 0; i < firstDay; i++) {
      days.push({ day: null, date: null, available: false, booked: false, past: false });
    }

    // Add actual days
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const dateStr = date.toISOString().split("T")[0];
      const isPast = date < today;
      const bookedEntry = bookedDates.find((b) => b.date === dateStr);
      const isFullyBooked = bookedEntry?.slots?.length === 4;

      days.push({
        day: i,
        date: date,
        available: !isPast && !isFullyBooked,
        booked: isFullyBooked,
        partiallyBooked: bookedEntry && !isFullyBooked,
        past: isPast,
      });
    }

    return days;
  };

  const calendarDays = generateCalendarDays();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
    setSelectedDate(null);
    setSelectedSlot(null);
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
    setSelectedDate(null);
    setSelectedSlot(null);
  };

  const isSlotBooked = (slotValue: string) => {
    if (!selectedDate) return false;
    const dateStr = selectedDate.toISOString().split("T")[0];
    const bookedEntry = bookedDates.find((b) => b.date === dateStr);
    return bookedEntry?.slots?.includes(slotValue);
  };

  const handleBookNow = () => {
    if (selectedDate && selectedSlot) {
      setShowBookingModal(true);
    }
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.phone) {
      alert("Please fill in all required fields");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("http://localhost:5000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "STUDIO_RENTAL",
          customerName: formData.name,
          customerEmail: formData.email,
          customerPhone: formData.phone,
          eventDate: selectedDate?.toISOString(),
          startTime: selectedSlot,
          duration: selectedTier.duration,
          eventType: formData.purpose || "Studio Rental",
          notes: formData.notes,
        }),
      });

      if (response.ok) {
        setBookingSuccess(true);
        setFormData({ name: "", email: "", phone: "", purpose: "", notes: "" });
        setTimeout(() => {
          setShowBookingModal(false);
          setBookingSuccess(false);
          setSelectedDate(null);
          setSelectedSlot(null);
        }, 3000);
      } else {
        const error = await response.json();
        alert(error.error || "Failed to submit booking. Please try again.");
      }
    } catch (error) {
      alert("An error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Hero Section with Background */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/services/studio.jpg"
            alt="Dance studio"
            fill
            className="object-cover opacity-20"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
        </div>

        <div className="container-custom relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-4xl mx-auto"
          >
            <span className="section-label">Professional Space</span>
            <h1 className="text-5xl md:text-7xl font-serif mb-6">
              Studio on{" "}
              <span className="text-primary-400 italic">Rent</span>
            </h1>
            <p className="text-white/60 text-xl mb-10 max-w-2xl mx-auto">
              A stunning, fully-equipped dance studio perfect for workshops,
              rehearsals, photoshoots, music videos, and private events.
            </p>

            {/* Quick Stats */}
            <div className="flex flex-wrap justify-center gap-8 md:gap-16">
              {[
                { value: "1500", label: "Sq Ft Space" },
                { value: "50+", label: "Capacity" },
                { value: "4.9", label: "Rating ★" },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                  className="text-center"
                >
                  <div className="text-4xl font-serif text-primary-400 mb-1">
                    {stat.value}
                  </div>
                  <div className="text-white/50 text-sm">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-16 bg-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {[
              "/images/services/studio.jpg",
              "/images/gallery/classical-1.jpg",
              "/images/gallery/bollywood-1.jpg",
              "/images/gallery/events-1.jpg",
            ].map((src, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`relative rounded-2xl overflow-hidden group cursor-pointer ${
                  index === 0 ? "col-span-2 row-span-2 h-[300px] md:h-[400px]" : "h-[140px] md:h-[192px]"
                }`}
              >
                <Image
                  src={src}
                  alt={`Studio view ${index + 1}`}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Amenities Section */}
      <section className="py-20 bg-background-light">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <span className="section-label">What&apos;s Included</span>
            <h2 className="text-4xl md:text-5xl font-serif">
              Studio <span className="text-primary-400 italic">Amenities</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {amenities.map((amenity, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center p-6 rounded-2xl bg-background-card border border-white/5 hover:border-primary-400/30 transition-all group"
              >
                <div className="w-14 h-14 rounded-xl bg-primary-400/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-400/20 transition-colors">
                  <amenity.icon className="text-primary-400" size={26} />
                </div>
                <h3 className="text-white font-medium mb-1">{amenity.name}</h3>
                <p className="text-white/50 text-sm">{amenity.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <span className="section-label">Transparent Pricing</span>
            <h2 className="text-4xl md:text-5xl font-serif">
              Rental <span className="text-primary-400 italic">Rates</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {pricingTiers.map((tier, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onClick={() => setSelectedTier(tier)}
                className={`relative card p-8 text-center cursor-pointer transition-all ${
                  tier.popular
                    ? "border-primary-400/50 bg-gradient-to-b from-primary-400/5 to-transparent"
                    : ""
                } ${selectedTier.name === tier.name ? "ring-2 ring-primary-400" : ""}`}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary-400 text-background text-xs font-bold rounded-full">
                    BEST VALUE
                  </div>
                )}
                <h3 className="text-2xl font-serif text-white mb-2">{tier.name}</h3>
                <div className="mb-6">
                  <span className="text-5xl font-serif text-primary-400">{tier.price}</span>
                  <span className="text-white/50 text-sm ml-2">{tier.unit}</span>
                </div>
                <ul className="space-y-3 mb-8 text-left">
                  {tier.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-white/70 text-sm">
                      <CheckCircle2 size={16} className="text-primary-400 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedTier(tier);
                    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={tier.popular ? "btn-primary w-full" : "btn-secondary w-full"}
                >
                  Select & Book
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking Calendar Section */}
      <section id="booking" className="py-20 bg-background-light">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <span className="section-label">Reserve Your Slot</span>
            <h2 className="text-4xl md:text-5xl font-serif">
              Check <span className="text-primary-400 italic">Availability</span>
            </h2>
            <p className="text-white/60 mt-4">
              Selected Package: <span className="text-primary-400 font-medium">{selectedTier.name} ({selectedTier.price})</span>
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Calendar */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="card p-6"
              >
                {/* Calendar Header */}
                <div className="flex items-center justify-between mb-6">
                  <button 
                    onClick={handlePrevMonth}
                    className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                  >
                    <ChevronLeft size={20} className="text-white/60" />
                  </button>
                  <h3 className="text-xl font-serif text-white">
                    {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                  </h3>
                  <button 
                    onClick={handleNextMonth}
                    className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                  >
                    <ChevronRight size={20} className="text-white/60" />
                  </button>
                </div>

                {/* Day Headers */}
                <div className="grid grid-cols-7 gap-2 mb-2">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div key={day} className="text-center text-white/40 text-sm py-2">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Days */}
                <div className="grid grid-cols-7 gap-2">
                  {calendarDays.map((dayObj, index) => (
                    <button
                      key={index}
                      disabled={!dayObj.available}
                      onClick={() => dayObj.date && setSelectedDate(dayObj.date)}
                      className={`aspect-square rounded-lg flex items-center justify-center text-sm font-medium transition-all ${
                        dayObj.day === null
                          ? "invisible"
                          : dayObj.past
                          ? "text-white/20 cursor-not-allowed"
                          : dayObj.booked
                          ? "bg-red-500/20 text-red-400 cursor-not-allowed"
                          : dayObj.partiallyBooked
                          ? selectedDate?.getDate() === dayObj.day && selectedDate?.getMonth() === currentMonth.getMonth()
                            ? "bg-primary-400 text-background"
                            : "bg-amber-500/20 text-amber-400 hover:bg-amber-500/30"
                          : selectedDate?.getDate() === dayObj.day && selectedDate?.getMonth() === currentMonth.getMonth()
                          ? "bg-primary-400 text-background"
                          : "text-white/80 hover:bg-white/10"
                      }`}
                    >
                      {dayObj.day}
                    </button>
                  ))}
                </div>

                {/* Legend */}
                <div className="flex items-center justify-center gap-6 mt-6 pt-6 border-t border-white/10">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded bg-primary-400" />
                    <span className="text-white/60">Available</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded bg-amber-500/50" />
                    <span className="text-white/60">Partial</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded bg-red-500/50" />
                    <span className="text-white/60">Booked</span>
                  </div>
                </div>
              </motion.div>

              {/* Time Slots & Booking */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="card p-6"
              >
                <h3 className="text-xl font-serif text-white mb-6">
                  {selectedDate
                    ? `Select Time for ${monthNames[selectedDate.getMonth()]} ${selectedDate.getDate()}`
                    : "Select a Date First"}
                </h3>

                {selectedDate ? (
                  <>
                    <div className="space-y-3 mb-6">
                      {timeSlots.map((slot, index) => {
                        const isBooked = isSlotBooked(slot.value);
                        return (
                          <button
                            key={index}
                            disabled={isBooked}
                            onClick={() => setSelectedSlot(slot.value)}
                            className={`w-full p-4 rounded-xl border text-left transition-all ${
                              isBooked
                                ? "border-red-500/30 bg-red-500/10 cursor-not-allowed"
                                : selectedSlot === slot.value
                                ? "border-primary-400 bg-primary-400/10"
                                : "border-white/10 hover:border-white/20"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <Clock
                                  size={18}
                                  className={isBooked ? "text-red-400" : selectedSlot === slot.value ? "text-primary-400" : "text-white/50"}
                                />
                                <div>
                                  <span className={isBooked ? "text-red-400" : selectedSlot === slot.value ? "text-white" : "text-white/70"}>
                                    {slot.label}
                                  </span>
                                  <p className="text-white/40 text-sm">{slot.time}</p>
                                </div>
                              </div>
                              {isBooked && <span className="text-red-400 text-xs">Booked</span>}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {selectedSlot && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-4"
                      >
                        <div className="p-4 rounded-xl bg-primary-400/10 border border-primary-400/30">
                          <p className="text-white/80 text-sm">
                            <strong className="text-white">Selected:</strong>{" "}
                            {monthNames[selectedDate.getMonth()]} {selectedDate.getDate()}, {selectedDate.getFullYear()} • {timeSlots.find(s => s.value === selectedSlot)?.time}
                          </p>
                          <p className="text-primary-400 text-sm mt-1">
                            Package: {selectedTier.name} - {selectedTier.price}
                          </p>
                        </div>
                        <button onClick={handleBookNow} className="btn-primary w-full">
                          Proceed to Book
                          <ArrowRight size={18} />
                        </button>
                      </motion.div>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-center h-48 text-white/40">
                    <p>Please select a date from the calendar</p>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-20 bg-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <span className="section-label">Perfect For</span>
            <h2 className="text-4xl md:text-5xl font-serif">
              How You Can <span className="text-primary-400 italic">Use It</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { emoji: "🎬", title: "Music Videos", description: "Shoot professional content" },
              { emoji: "📸", title: "Photoshoots", description: "Fashion & portfolio shoots" },
              { emoji: "🎭", title: "Workshops", description: "Host dance masterclasses" },
              { emoji: "🎉", title: "Private Events", description: "Parties & celebrations" },
              { emoji: "🎤", title: "Rehearsals", description: "Practice for performances" },
              { emoji: "💃", title: "Auditions", description: "Casting & talent search" },
              { emoji: "🧘", title: "Yoga Sessions", description: "Wellness & fitness" },
              { emoji: "🎓", title: "Classes", description: "Teaching & training" },
            ].map((useCase, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="feature-card text-center"
              >
                <div className="text-4xl mb-3">{useCase.emoji}</div>
                <h3 className="text-white font-medium mb-1">{useCase.title}</h3>
                <p className="text-white/50 text-sm">{useCase.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-b from-background-light to-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-4xl md:text-5xl font-serif mb-6">
              Questions About{" "}
              <span className="text-primary-400 italic">Booking?</span>
            </h2>
            <p className="text-white/60 text-lg mb-10">
              Contact us for custom requirements, bulk bookings, or any questions.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/contact" className="btn-primary">
                Contact Us
                <ArrowRight size={18} />
              </Link>
              <a href="tel:+917977580785" className="btn-secondary">
                <Phone size={18} />
                Call +91 7977580785
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Booking Modal */}
      <AnimatePresence>
        {showBookingModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowBookingModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-background-card border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {bookingSuccess ? (
                <div className="p-8 text-center">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 size={32} className="text-green-400" />
                  </div>
                  <h2 className="text-2xl font-serif text-white mb-2">Booking Submitted!</h2>
                  <p className="text-white/60">
                    We&apos;ll confirm your booking within 24 hours via email and phone.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between p-6 border-b border-white/10">
                    <div>
                      <h2 className="text-xl font-serif text-white">Complete Your Booking</h2>
                      <p className="text-white/60 text-sm">
                        {selectedDate && monthNames[selectedDate.getMonth()]} {selectedDate?.getDate()}, {selectedDate?.getFullYear()} • {timeSlots.find(s => s.value === selectedSlot)?.time}
                      </p>
                    </div>
                    <button onClick={() => setShowBookingModal(false)} className="text-white/40 hover:text-white">
                      <X size={20} />
                    </button>
                  </div>

                  <form onSubmit={handleSubmitBooking} className="p-6 space-y-4">
                    <div>
                      <label className="block text-white/60 text-sm mb-2">Full Name *</label>
                      <div className="relative">
                        <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Your full name"
                          className="w-full pl-10 pr-4 py-3 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-white/60 text-sm mb-2">Email *</label>
                      <div className="relative">
                        <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="your@email.com"
                          className="w-full pl-10 pr-4 py-3 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-white/60 text-sm mb-2">Phone *</label>
                      <div className="relative">
                        <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="+91 9876543210"
                          className="w-full pl-10 pr-4 py-3 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-white/60 text-sm mb-2">Purpose of Booking</label>
                      <select
                        value={formData.purpose}
                        onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                        className="w-full px-4 py-3 bg-background border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-400"
                      >
                        <option value="">Select purpose</option>
                        <option value="Workshop">Workshop</option>
                        <option value="Rehearsal">Rehearsal</option>
                        <option value="Photoshoot">Photoshoot</option>
                        <option value="Music Video">Music Video</option>
                        <option value="Private Event">Private Event</option>
                        <option value="Yoga/Fitness">Yoga/Fitness</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-white/60 text-sm mb-2">Additional Notes</label>
                      <div className="relative">
                        <MessageSquare size={18} className="absolute left-3 top-3 text-white/40" />
                        <textarea
                          rows={3}
                          value={formData.notes}
                          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                          placeholder="Any special requirements..."
                          className="w-full pl-10 pr-4 py-3 bg-background border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary-400"
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-primary-400/10 border border-primary-400/30">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-white/60">Package</span>
                        <span className="text-white">{selectedTier.name}</span>
                      </div>
                      <div className="flex justify-between text-lg font-serif">
                        <span className="text-white/60">Total</span>
                        <span className="text-primary-400">{selectedTier.price}</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary w-full"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          Confirm Booking
                          <ArrowRight size={18} />
                        </>
                      )}
                    </button>

                    <p className="text-white/40 text-xs text-center">
                      You&apos;ll receive a confirmation call/email within 24 hours
                    </p>
                  </form>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
