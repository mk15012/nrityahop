"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Classes data - using local images from /public/images/classes/
const classes = [
  {
    id: "kathak",
    title: "Kathak",
    category: "Classical",
    ageGroup: "8+ Years",
    description:
      "Dive into the classical elegance of storytelling through rhythmic footwork and expressions. Learn the ancient art of North Indian classical dance.",
    level: "Beginner to Professional",
    image: "/images/classes/kathak.jpg",
    categoryColor: "bg-amber-500/20 text-amber-300",
    ageColor: "bg-white/10 text-white/80",
  },
  {
    id: "bollywood",
    title: "Bollywood",
    category: "Filmi",
    ageGroup: "All Ages",
    description:
      "Learn the vibrant and expressive dance style from Indian cinema. From romantic songs to high-energy numbers, master them all!",
    level: "All Levels",
    image: "/images/classes/bollywood.jpg",
    categoryColor: "bg-rose-500/20 text-rose-300",
    ageColor: "bg-white/10 text-white/80",
  },
  {
    id: "bharatanatyam",
    title: "Bharatanatyam",
    category: "Classical",
    ageGroup: "8+ Years",
    description:
      "Learn the ancient art of Bharatanatyam with strong technique and devotional grace. A classical South Indian dance form.",
    level: "Beginner to Advanced",
    image: "/images/classes/bharatanatyam.jpg",
    categoryColor: "bg-amber-500/20 text-amber-300",
    ageColor: "bg-white/10 text-white/80",
  },
  {
    id: "zumba",
    title: "Zumba Fitness",
    category: "Fitness",
    ageGroup: "Adults",
    description:
      "Get fit while having fun! High-energy dance fitness sessions combining Latin rhythms with easy-to-follow moves for a full-body workout.",
    level: "All Levels",
    image: "/images/classes/zumba.jpg",
    categoryColor: "bg-green-500/20 text-green-300",
    ageColor: "bg-white/10 text-white/80",
  },
  {
    id: "kids",
    title: "Kids Batch",
    category: "Kids",
    ageGroup: "4-12 Years",
    description:
      "Engaging and interactive dance classes designed for children to build rhythm, confidence, and coordination in a fun environment.",
    level: "Beginner",
    image: "/images/classes/kids.jpg",
    categoryColor: "bg-pink-500/20 text-pink-300",
    ageColor: "bg-white/10 text-white/80",
  },
  {
    id: "hip-hop",
    title: "Hip-Hop",
    category: "Urban",
    ageGroup: "All Ages",
    description:
      "Groove to energetic beats and dynamic street-style movements. Perfect for those who love urban dance culture and express themselves through choreography.",
    level: "Beginner to Advanced",
    image: "/images/classes/hiphop.jpg",
    categoryColor: "bg-purple-500/20 text-purple-300",
    ageColor: "bg-white/10 text-white/80",
  },
  {
    id: "semi-classical",
    title: "Semi-Classical",
    category: "Fusion",
    ageGroup: "All Ages",
    description:
      "A beautiful blend of classical grace and expressive modern movements. Perfect for those who love both traditional and contemporary styles.",
    level: "Intermediate",
    image: "/images/classes/semiclassical.jpg",
    categoryColor: "bg-indigo-500/20 text-indigo-300",
    ageColor: "bg-white/10 text-white/80",
  },
  {
    id: "freestyle",
    title: "Freestyle",
    category: "Modern",
    ageGroup: "All Ages",
    description:
      "Express yourself freely! Learn to dance to any music with creative movements and develop your own unique style.",
    level: "All Levels",
    image: "/images/classes/freestyle.jpg",
    categoryColor: "bg-cyan-500/20 text-cyan-300",
    ageColor: "bg-white/10 text-white/80",
  },
  {
    id: "bollyhop",
    title: "BollyHop",
    category: "Fusion",
    ageGroup: "All Ages",
    description:
      "The perfect fusion of Bollywood swag and Hip-Hop groove! A high-energy dance style that combines the best of both worlds.",
    level: "All Levels",
    image: "/images/nrityahop/workshop-2.jpg",
    categoryColor: "bg-orange-500/20 text-orange-300",
    ageColor: "bg-white/10 text-white/80",
  },
  {
    id: "contemporary",
    title: "Contemporary",
    category: "Modern",
    ageGroup: "12+ Years",
    description:
      "Explore fluid movements and emotional expression through contemporary dance. A blend of ballet, jazz, and lyrical styles.",
    level: "Intermediate to Advanced",
    image: "/images/nrityahop/workshop-6.jpg",
    categoryColor: "bg-teal-500/20 text-teal-300",
    ageColor: "bg-white/10 text-white/80",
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

export default function ClassesPage() {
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
            <span className="section-label">Dance Programs</span>
            <h1 className="text-5xl md:text-6xl font-serif mb-6">
              Our <span className="text-primary-400 italic">Classes</span>
            </h1>
            <p className="text-white/60 text-lg">
              Discover a vibrant mix of classical, modern, and fitness-oriented
              classes crafted for all ages and abilities.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Classes Grid */}
      <section className="pb-20 bg-background">
        <div className="container-custom">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {classes.map((classItem, index) => (
              <motion.div
                key={classItem.id}
                id={classItem.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group card overflow-hidden hover:border-primary-400/30 transition-all duration-300"
              >
                {/* Image */}
                <div className="relative h-56 overflow-hidden">
                  <Image
                    src={classItem.image}
                    alt={classItem.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background-card to-transparent" />
                </div>

                {/* Content */}
                <div className="p-6">
                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${classItem.categoryColor}`}
                    >
                      {classItem.category}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${classItem.ageColor}`}
                    >
                      {classItem.ageGroup}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-2xl font-serif text-white mb-3">
                    {classItem.title}
                  </h3>

                  {/* Description */}
                  <p className="text-white/60 text-sm mb-4 line-clamp-3">
                    {classItem.description}
                  </p>

                  {/* Level & Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <span className="text-white/40 text-sm">
                      {classItem.level}
                    </span>
                    <div className="flex items-center gap-4">
                      <Link
                        href={`/contact?class=${encodeURIComponent(classItem.title)}`}
                        className="inline-flex items-center gap-1 text-white/60 text-sm font-medium hover:text-white transition-colors"
                      >
                        Book Trial
                      </Link>
                      <Link
                        href={`/classes/${classItem.id}`}
                        className="inline-flex items-center gap-2 text-primary-400 text-sm font-medium hover:gap-3 transition-all"
                      >
                        Learn More
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Custom Training CTA */}
      <section className="py-16 bg-background-light">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <p className="text-white/70 text-lg mb-6">
              Can&apos;t find what you&apos;re looking for? We offer custom
              training too!
            </p>
            <Link href="/contact" className="btn-primary">
              Contact Us
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Class Details Section */}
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
              Why Learn With Us
            </motion.span>
            <motion.h2
              variants={fadeInUp}
              className="text-4xl md:text-5xl font-serif mb-4"
            >
              The Nritya Hop{" "}
              <span className="text-primary-400 italic">Difference</span>
            </motion.h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Small Batch Sizes",
                description:
                  "Personal attention with limited students per batch for effective learning",
                icon: "👥",
              },
              {
                title: "Flexible Timings",
                description:
                  "Morning, evening, and weekend batches to fit your schedule",
                icon: "⏰",
              },
              {
                title: "Progress Tracking",
                description:
                  "Regular assessments and feedback to track your dance journey",
                icon: "📈",
              },
              {
                title: "Performance Ready",
                description:
                  "Regular stage performances and annual recitals for students",
                icon: "🎭",
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="feature-card text-center"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-serif text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-white/60 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Enrollment CTA */}
      <section className="section bg-gradient-to-b from-background-light to-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-4xl md:text-5xl font-serif mb-6">
              Ready to Start{" "}
              <span className="text-primary-400 italic">Dancing?</span>
            </h2>
            <p className="text-white/60 text-lg mb-10">
              Book a free trial class and experience the joy of dance at Nritya
              Hop.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/contact" className="btn-primary">
                Book Free Trial
                <ArrowRight size={18} />
              </Link>
              <Link href="/schedule" className="btn-secondary">
                View Schedule
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

