"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Play,
  Users,
  Clock,
  Heart,
  Award,
} from "lucide-react";

// Hero gradient themes for slideshow effect
const heroThemes = [
  {
    primary: "bg-gradient-to-br from-primary-400/20 via-cyan-500/10 to-teal-600/20",
    glow: "bg-primary-400/25",
  },
  {
    primary: "bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-rose-500/15",
    glow: "bg-amber-400/20",
  },
  {
    primary: "bg-gradient-to-br from-purple-500/15 via-pink-500/10 to-rose-500/15",
    glow: "bg-purple-400/20",
  },
];

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

// Stats data
const stats = [
  { number: "10+", label: "Dance Styles" },
  { number: "500+", label: "Happy Students" },
  { number: "5+", label: "Years Experience" },
];

// Classes data - featuring Indian dance styles with local images
const classes = [
  {
    title: "Kathak",
    category: "Classical",
    description:
      "Master the classical elegance of storytelling through rhythmic footwork, graceful spins and expressive gestures.",
    image: "/images/classes/kathak.jpg",
    href: "/classes/kathak",
  },
  {
    title: "Bollywood",
    category: "Filmi",
    description:
      "Learn vibrant and energetic dance moves from the latest Bollywood hits and timeless classics.",
    image: "/images/classes/bollywood.jpg",
    href: "/classes/bollywood",
  },
  {
    title: "Bharatanatyam",
    category: "Classical",
    description:
      "Experience the ancient art of South Indian classical dance with powerful expressions and intricate footwork.",
    image: "/images/classes/bharatanatyam.jpg",
    href: "/classes/bharatanatyam",
  },
  {
    title: "Kids Batch",
    category: "Children",
    description:
      "Fun and engaging dance classes for kids featuring Bollywood, folk and freestyle dance forms.",
    image: "/images/classes/kids.jpg",
    href: "/classes/kids",
  },
];

// Features data
const features = [
  {
    icon: Users,
    title: "Expert Instructors",
    description: "Learn from passionate professionals with years of experience",
  },
  {
    icon: Award,
    title: "All Skill Levels",
    description: "From beginners to advanced dancers, everyone is welcome",
  },
  {
    icon: Clock,
    title: "Flexible Timings",
    description: "Multiple batch timings to fit your schedule",
  },
  {
    icon: Heart,
    title: "Inclusive Community",
    description: "A supportive environment where everyone belongs",
  },
];

export default function HomePage() {
  const [currentTheme, setCurrentTheme] = useState(0);

  // Auto-advance theme every 6 seconds for subtle color shift
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTheme((prev) => (prev + 1) % heroThemes.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Animated gradient background */}
        <div className="absolute inset-0 z-0 bg-background">
          {/* Base dark gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-background via-background-light to-background" />
          
          {/* Animated color overlay */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTheme}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, ease: "easeInOut" }}
              className={`absolute inset-0 ${heroThemes[currentTheme].primary}`}
            />
          </AnimatePresence>
          
          {/* Floating glow orbs */}
          <motion.div 
            className={`absolute right-1/4 top-1/3 w-[600px] h-[600px] ${heroThemes[currentTheme].glow} rounded-full blur-[150px]`}
            animate={{ 
              x: [0, 50, 0],
              y: [0, -30, 0],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div 
            className="absolute left-1/4 bottom-1/4 w-[400px] h-[400px] bg-primary-400/10 rounded-full blur-[120px]"
            animate={{ 
              x: [0, -30, 0],
              y: [0, 40, 0],
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
          
          {/* Subtle grid pattern overlay */}
          <div className="absolute inset-0 opacity-[0.02]" 
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                               linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
              backgroundSize: '50px 50px'
            }}
          />
        </div>

        {/* Content - Left aligned, matching navbar padding */}
        <div className="relative z-10 w-full px-6 md:px-10 lg:px-16 xl:px-20 pt-24">
          <div className="max-w-xl">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary-400/30 bg-primary-400/5 mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-primary-400" />
              <span className="text-primary-400 text-sm font-medium">
                Where Passion Meets Performance
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl md:text-6xl lg:text-7xl font-serif mb-6"
            >
              Step into the
              <br />
              <span className="text-primary-400 italic">World of Dance</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-xl text-white/70 mb-8 max-w-xl"
            >
              Join Nritya Hop Dance Studio and express yourself through the
              rhythm of{" "}
              <span className="text-white font-medium">Kathak</span>,{" "}
              <span className="text-white font-medium">Hip-Hop</span>,{" "}
              <span className="text-white font-medium">Zumba</span>, and more.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-wrap gap-4"
            >
              <Link href="/classes" className="btn-primary">
                Explore Classes
                <ArrowRight size={18} />
              </Link>
              <button className="btn-secondary">
                <Play size={18} />
                Watch Our Story
              </button>
            </motion.div>
          </div>
        </div>

        {/* Stats Bar - Left aligned, matching navbar padding */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="absolute bottom-0 left-0 right-0 z-20"
        >
          <div className="px-6 md:px-10 lg:px-16 xl:px-20 pb-20">
            <div className="flex flex-wrap gap-12 md:gap-20">
              {stats.map((stat, index) => (
                <div key={index} className="text-left">
                  <div className="text-3xl md:text-4xl font-serif text-white mb-1">
                    {stat.number}
                  </div>
                  <div className="text-xs text-white/70 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Scroll indicator - centered, blinking mouse icon */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
            <motion.div 
              className="flex flex-col items-center gap-2"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="text-[10px] tracking-[0.3em] uppercase text-white/60 font-medium">
                Scroll
              </span>
              {/* Mouse icon with animated dot */}
              <div className="relative w-5 h-8 rounded-full border-2 border-white/40 flex justify-center pt-1.5">
                <motion.div
                  className="w-1 h-1 bg-primary-400 rounded-full"
                  animate={{ 
                    y: [0, 10, 0],
                    opacity: [1, 0.3, 1]
                  }}
                  transition={{ 
                    duration: 1.5, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Classes Section */}
      <section className="section bg-background">
        <div className="container-custom">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2
              variants={fadeInUp}
              className="text-4xl md:text-5xl font-serif mb-4"
            >
              Dance & Fitness{" "}
              <span className="text-primary-400 italic">Classes</span>
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              className="text-white/60 max-w-2xl mx-auto"
            >
              Discover a vibrant mix of classical, modern, and fitness-oriented
              classes crafted for all ages and abilities.
            </motion.p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {classes.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group relative h-[400px] rounded-2xl overflow-hidden"
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                <div className="absolute inset-0 p-6 flex flex-col justify-end">
                  <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-xs text-white/80 mb-3 w-fit">
                    {item.category}
                  </span>
                  <h3 className="text-2xl font-serif text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-white/60 text-sm mb-4 line-clamp-2">
                    {item.description}
                  </p>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-2 text-primary-400 text-sm font-medium hover:gap-3 transition-all"
                  >
                    Learn More
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="text-center mt-12"
          >
            <Link
              href="/classes"
              className="inline-flex items-center gap-2 px-8 py-4 bg-transparent border border-white/20 text-white rounded-lg hover:bg-white/5 transition-all"
            >
              View All Classes
              <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section className="section bg-background-light">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <span className="section-label">About Us</span>
              <h2 className="text-4xl md:text-5xl font-serif mb-6">
                Bringing Dance to
                <br />
                <span className="text-primary-400 italic">Every Heart</span>
              </h2>
              <p className="text-white/70 mb-6">
                Founded by{" "}
                <span className="text-white font-medium">
                  Rupesh and Varsha
                </span>
                , Nritya Hop Dance Studio was built with a vision to make dance
                accessible, enjoyable, and empowering for all age groups.
              </p>
              <p className="text-white/70 mb-6">
                We offer a wide variety of classes, from classical forms like
                Kathak and Bharatanatyam to energetic styles like Hip-Hop,
                Zumba, and Bollywood Freestyle. For our younger dancers, we have
                dedicated Kid&apos;s and Toddler batches, along with gymnastics
                to build strength and coordination.
              </p>
              <Link href="/about" className="btn-primary">
                Learn More About Us
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-2 gap-4"
            >
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="feature-card flex flex-col items-start"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary-400/10 flex items-center justify-center mb-4">
                    <feature.icon className="text-primary-400" size={24} />
                  </div>
                  <h3 className="text-lg font-serif text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-white/60">{feature.description}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Special Services Section */}
      <section className="section bg-background">
        <div className="container-custom">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.span variants={fadeInUp} className="section-label">
              Special Services
            </motion.span>
            <motion.h2
              variants={fadeInUp}
              className="text-4xl md:text-5xl font-serif mb-4"
            >
              Beyond Regular{" "}
              <span className="text-primary-400 italic">Classes</span>
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-white/60 max-w-2xl mx-auto">
              Make your special occasions unforgettable or host your own dance
              events in our professional space.
            </motion.p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Wedding Choreography */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative h-[450px] rounded-2xl overflow-hidden group"
            >
              <Image
                src="/images/services/wedding.jpg"
                alt="Wedding sangeet dance celebration"
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute inset-0 p-8 flex flex-col justify-end">
                <span className="inline-flex items-center gap-2 text-primary-400 text-sm mb-3">
                  <Heart size={16} />
                  Wedding & Events
                </span>
                <h3 className="text-3xl font-serif text-white mb-3">
                  Sangeet & Wedding Choreography
                </h3>
                <p className="text-white/70 mb-6 max-w-md">
                  Make your sangeet unforgettable with custom choreography for
                  the entire family. From romantic couple dances to group
                  performances, we create magical moments.
                </p>
                <Link href="/special-services" className="btn-accent w-fit">
                  Book Consultation
                  <ArrowRight size={18} />
                </Link>
              </div>
            </motion.div>

            {/* Studio Rental */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="relative h-[450px] rounded-2xl overflow-hidden group"
            >
              <Image
                src="/images/services/studio.jpg"
                alt="Professional dance studio with mirrors"
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute inset-0 p-8 flex flex-col justify-end">
                <span className="inline-flex items-center gap-2 text-primary-400 text-sm mb-3">
                  <Award size={16} />
                  Studio Space
                </span>
                <h3 className="text-3xl font-serif text-white mb-3">
                  Studio on Rent
                </h3>
                <p className="text-white/70 mb-6 max-w-md">
                  Our spacious, fully-equipped studio is available for
                  workshops, rehearsals, photoshoots, and private events.
                  Professional sound system and mirrors included.
                </p>
                <Link href="/studio-rental" className="btn-accent w-fit">
                  Check Availability
                  <ArrowRight size={18} />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section bg-gradient-to-b from-background-light to-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="section-label">Start Your Journey</span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif mb-6">
              Ready to Discover the
              <br />
              <span className="text-primary-400 italic">Dancer in You?</span>
            </h2>
            <p className="text-white/60 text-lg mb-10 max-w-2xl mx-auto">
              Whether you&apos;re a complete beginner or looking to refine your
              skills, our expert instructors are here to guide you every step of
              the way.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-10">
              <Link href="/contact" className="btn-primary text-lg px-10 py-5">
                Book Your Free Trial
                <ArrowRight size={20} />
              </Link>
              <a
                href="tel:+917977580785"
                className="btn-secondary text-lg px-10 py-5"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                Call +91 7977580785
              </a>
            </div>

            <div className="flex flex-wrap justify-center gap-8 text-sm text-white/50">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary-400" />
                No commitment required
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary-400" />
                All ages welcome
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary-400" />
                Professional instructors
              </span>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

