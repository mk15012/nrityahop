"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Heart, Building2, Star, Phone } from "lucide-react";

// Wedding features
const weddingFeatures = [
  "Custom choreography for all songs",
  "Training for complete beginners",
  "Group and solo performances",
  "On-location rehearsals available",
  "Costume and prop suggestions",
];

// Studio amenities
const studioAmenities = [
  "Spacious wooden dance floor",
  "Full-length mirrors",
  "Professional sound system",
  "Air conditioned space",
  "Flexible hourly/daily rates",
];

export default function SpecialServicesPage() {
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
            <span className="section-label">Special Services</span>
            <h1 className="text-5xl md:text-6xl font-serif mb-6">
              Beyond <span className="text-primary-400 italic">Classes</span>
            </h1>
            <p className="text-white/60 text-lg">
              Make your special occasions unforgettable or host your own dance
              events in our professional space.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Sangeet & Wedding Choreography Section */}
      <section className="py-20 bg-background">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left - Content */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              {/* Label */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary-400/10 flex items-center justify-center">
                  <Heart className="text-primary-400" size={24} />
                </div>
                <span className="text-primary-400 font-medium">
                  Wedding & Events
                </span>
              </div>

              {/* Title */}
              <h2 className="text-4xl md:text-5xl font-serif mb-6">
                Sangeet & Wedding{" "}
                <span className="text-primary-400 italic">Choreography</span>
              </h2>

              {/* Description */}
              <p className="text-white/70 mb-8">
                Make your sangeet the most memorable part of your wedding
                celebrations! We create custom choreography for the bride,
                groom, family members, and friends — from romantic couple dances
                to high-energy group performances.
              </p>

              {/* Features */}
              <ul className="space-y-4 mb-8">
                {weddingFeatures.map((feature, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="flex items-center gap-3 text-white/80"
                  >
                    <Star className="text-primary-400 flex-shrink-0" size={18} />
                    {feature}
                  </motion.li>
                ))}
              </ul>

              {/* Buttons */}
              <div className="flex flex-wrap gap-4">
                <Link href="/contact" className="btn-accent">
                  Book Consultation
                </Link>
                <a
                  href="tel:+917977580785"
                  className="btn-secondary inline-flex items-center gap-2"
                >
                  <Phone size={18} />
                  Call Now
                </a>
              </div>
            </motion.div>

            {/* Right - Image */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative"
            >
              <div className="relative h-[400px] md:h-[500px] rounded-2xl overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=1200&auto=format&fit=crop"
                  alt="Wedding choreography"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent" />
              </div>
              {/* Decorative element */}
              <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-primary-400/10 rounded-2xl -z-10" />
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-accent-gold/10 rounded-2xl -z-10" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Studio on Rent Section */}
      <section className="py-20 bg-background-light">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left - Image */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative order-2 lg:order-1"
            >
              <div className="relative h-[400px] md:h-[500px] rounded-2xl overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1594737626072-90dc274bc2bd?q=80&w=1200&auto=format&fit=crop"
                  alt="Dance studio space"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent" />
              </div>
              {/* Decorative element */}
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-primary-400/10 rounded-2xl -z-10" />
              <div className="absolute -top-6 -left-6 w-24 h-24 bg-accent-gold/10 rounded-2xl -z-10" />
            </motion.div>

            {/* Right - Content */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="order-1 lg:order-2"
            >
              {/* Label */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary-400/10 flex items-center justify-center">
                  <Building2 className="text-primary-400" size={24} />
                </div>
                <span className="text-primary-400 font-medium">
                  Studio Space
                </span>
              </div>

              {/* Title */}
              <h2 className="text-4xl md:text-5xl font-serif mb-6">
                Studio on <span className="text-primary-400 italic">Rent</span>
              </h2>

              {/* Description */}
              <p className="text-white/70 mb-8">
                Our spacious, fully-equipped dance studio is available for rent.
                Perfect for workshops, rehearsals, photoshoots, video shoots,
                and private events.
              </p>

              {/* Amenities */}
              <ul className="space-y-4 mb-8">
                {studioAmenities.map((amenity, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="flex items-center gap-3 text-white/80"
                  >
                    <Star className="text-primary-400 flex-shrink-0" size={18} />
                    {amenity}
                  </motion.li>
                ))}
              </ul>

              {/* Buttons */}
              <div className="flex flex-wrap gap-4">
                <Link href="/studio-rental" className="btn-accent">
                  Check Availability
                </Link>
                <a
                  href="tel:+917977580785"
                  className="btn-secondary inline-flex items-center gap-2"
                >
                  <Phone size={18} />
                  Call Now
                </a>
              </div>
            </motion.div>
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
            <span className="section-label">Pricing</span>
            <h2 className="text-4xl md:text-5xl font-serif mb-4">
              Wedding <span className="text-primary-400 italic">Packages</span>
            </h2>
            <p className="text-white/60 max-w-2xl mx-auto">
              Choose the perfect package for your celebration
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: "Basic",
                price: "₹15,000",
                description: "Perfect for intimate celebrations",
                features: [
                  "1 performance choreography",
                  "Up to 5 dancers",
                  "4 practice sessions",
                  "Song selection help",
                  "Basic costume guidance",
                ],
                popular: false,
              },
              {
                name: "Premium",
                price: "₹35,000",
                description: "Most popular for family sangeets",
                features: [
                  "3 performance choreographies",
                  "Up to 15 dancers",
                  "8 practice sessions",
                  "On-location rehearsal",
                  "Costume & prop guidance",
                  "Day-of coordination",
                ],
                popular: true,
              },
              {
                name: "Royal",
                price: "₹75,000",
                description: "For grand celebrations",
                features: [
                  "Unlimited choreographies",
                  "Unlimited dancers",
                  "12+ practice sessions",
                  "Multiple on-location visits",
                  "Complete event styling",
                  "Day-of coordination",
                  "Backup dancers available",
                ],
                popular: false,
              },
            ].map((pkg, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`card p-8 relative ${
                  pkg.popular ? "border-primary-400/50 scale-105" : ""
                }`}
              >
                {pkg.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary-400 text-background text-xs font-semibold rounded-full">
                    Most Popular
                  </div>
                )}
                <h3 className="text-2xl font-serif text-white mb-2">
                  {pkg.name}
                </h3>
                <p className="text-white/60 text-sm mb-4">{pkg.description}</p>
                <div className="text-4xl font-serif text-primary-400 mb-6">
                  {pkg.price}
                </div>
                <ul className="space-y-3 mb-8">
                  {pkg.features.map((feature, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-white/70 text-sm"
                    >
                      <Star
                        className="text-primary-400 flex-shrink-0 mt-0.5"
                        size={14}
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/contact"
                  className={pkg.popular ? "btn-primary w-full" : "btn-secondary w-full"}
                >
                  Get Started
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Studio Rental Pricing */}
      <section className="py-20 bg-background-light">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <span className="section-label">Studio Rental</span>
            <h2 className="text-4xl md:text-5xl font-serif mb-4">
              Rental <span className="text-primary-400 italic">Rates</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                duration: "Hourly",
                price: "₹500",
                unit: "/hour",
                note: "Minimum 2 hours",
              },
              {
                duration: "Half Day",
                price: "₹2,000",
                unit: "/4 hours",
                note: "Best for workshops",
              },
              {
                duration: "Full Day",
                price: "₹3,500",
                unit: "/8 hours",
                note: "Best for events",
              },
            ].map((rate, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="feature-card text-center"
              >
                <h3 className="text-lg font-serif text-white mb-4">
                  {rate.duration}
                </h3>
                <div className="mb-2">
                  <span className="text-4xl font-serif text-primary-400">
                    {rate.price}
                  </span>
                  <span className="text-white/60 text-sm">{rate.unit}</span>
                </div>
                <p className="text-white/40 text-sm">{rate.note}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-center mt-10"
          >
            <Link href="/studio-rental" className="btn-primary">
              Book Studio Space
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-4xl md:text-5xl font-serif mb-6">
              Have Questions?{" "}
              <span className="text-primary-400 italic">Let&apos;s Talk!</span>
            </h2>
            <p className="text-white/60 text-lg mb-10">
              We&apos;d love to hear about your event and help make it
              unforgettable.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/contact" className="btn-primary">
                Contact Us
              </Link>
              <a href="tel:+917977580785" className="btn-secondary">
                <Phone size={18} />
                +91 7977580785
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

