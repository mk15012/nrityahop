"use client";

import { useState } from "react";
import { motion } from "framer-motion";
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
    features: ["Minimum 2 hours", "Sound system included", "AC included"],
    popular: false,
  },
  {
    name: "Half Day",
    price: "₹2,000",
    unit: "4 hours",
    features: ["Best for workshops", "Sound system included", "AC included", "Changing room access"],
    popular: true,
  },
  {
    name: "Full Day",
    price: "₹3,500",
    unit: "8 hours",
    features: ["Best for events", "Sound system included", "AC included", "Changing room access", "Early access setup"],
    popular: false,
  },
];

// Sample availability data
const generateCalendarDays = () => {
  const days = [];
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();

  // Add empty days for alignment
  for (let i = 0; i < firstDay; i++) {
    days.push({ day: null, available: false });
  }

  // Add actual days
  for (let i = 1; i <= daysInMonth; i++) {
    const isPast = i < today.getDate();
    const isBooked = [5, 12, 15, 22, 28].includes(i);
    days.push({
      day: i,
      available: !isPast && !isBooked,
      booked: isBooked,
      past: isPast,
    });
  }

  return days;
};

export default function StudioRentalPage() {
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const calendarDays = generateCalendarDays();

  const timeSlots = [
    "7:00 AM - 11:00 AM",
    "11:00 AM - 3:00 PM",
    "3:00 PM - 7:00 PM",
    "7:00 PM - 10:00 PM",
  ];

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const currentMonth = monthNames[new Date().getMonth()];
  const currentYear = new Date().getFullYear();

  return (
    <>
      {/* Hero Section with Background */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1594737626072-90dc274bc2bd?q=80&w=1920&auto=format&fit=crop"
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
              "https://images.unsplash.com/photo-1594737626072-90dc274bc2bd?q=80&w=600&auto=format&fit=crop",
              "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=600&auto=format&fit=crop",
              "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?q=80&w=600&auto=format&fit=crop",
              "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=600&auto=format&fit=crop",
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
                className={`relative card p-8 text-center ${
                  tier.popular
                    ? "border-primary-400/50 bg-gradient-to-b from-primary-400/5 to-transparent"
                    : ""
                }`}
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
                <Link
                  href="#booking"
                  className={tier.popular ? "btn-primary w-full" : "btn-secondary w-full"}
                >
                  Book Now
                </Link>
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
                  <button className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                    <ChevronLeft size={20} className="text-white/60" />
                  </button>
                  <h3 className="text-xl font-serif text-white">
                    {currentMonth} {currentYear}
                  </h3>
                  <button className="p-2 hover:bg-white/5 rounded-lg transition-colors">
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
                      onClick={() => dayObj.day && setSelectedDate(dayObj.day)}
                      className={`aspect-square rounded-lg flex items-center justify-center text-sm font-medium transition-all ${
                        dayObj.day === null
                          ? "invisible"
                          : dayObj.past
                          ? "text-white/20 cursor-not-allowed"
                          : dayObj.booked
                          ? "bg-red-500/20 text-red-400 cursor-not-allowed"
                          : selectedDate === dayObj.day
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
                    <div className="w-3 h-3 rounded bg-red-500/50" />
                    <span className="text-white/60">Booked</span>
                  </div>
                </div>
              </motion.div>

              {/* Time Slots & Booking Form */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="card p-6"
              >
                <h3 className="text-xl font-serif text-white mb-6">
                  {selectedDate
                    ? `Select Time for ${currentMonth} ${selectedDate}`
                    : "Select a Date First"}
                </h3>

                {selectedDate ? (
                  <>
                    <div className="space-y-3 mb-6">
                      {timeSlots.map((slot, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedSlot(slot)}
                          className={`w-full p-4 rounded-xl border text-left transition-all ${
                            selectedSlot === slot
                              ? "border-primary-400 bg-primary-400/10"
                              : "border-white/10 hover:border-white/20"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Clock
                              size={18}
                              className={selectedSlot === slot ? "text-primary-400" : "text-white/50"}
                            />
                            <span className={selectedSlot === slot ? "text-white" : "text-white/70"}>
                              {slot}
                            </span>
                          </div>
                        </button>
                      ))}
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
                            {currentMonth} {selectedDate}, {currentYear} • {selectedSlot}
                          </p>
                        </div>
                        <Link href="/contact" className="btn-primary w-full">
                          Proceed to Book
                          <ArrowRight size={18} />
                        </Link>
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
              Ready to Book the{" "}
              <span className="text-primary-400 italic">Space?</span>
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
    </>
  );
}

