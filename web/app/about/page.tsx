"use client";

import { motion } from "framer-motion";
import { Users, Award, Heart, TrendingUp } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

// Stats data
const stats = [
  { number: "7+", label: "Years of Teaching" },
  { number: "2500+", label: "Students Trained" },
  { number: "5000+", label: "Sessions Conducted" },
  { number: "98%", label: "Success Rate" },
];

// Values data
const values = [
  {
    icon: Users,
    title: "Community",
    description: "Building a supportive family of dancers",
  },
  {
    icon: Award,
    title: "Excellence",
    description: "Striving for the highest standards",
  },
  {
    icon: Heart,
    title: "Passion",
    description: "Teaching with love and dedication",
  },
  {
    icon: TrendingUp,
    title: "Growth",
    description: "Continuous improvement for all",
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

export default function AboutPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-gradient-to-b from-background-light to-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="section-label">Our Story</span>
            <h1 className="text-5xl md:text-6xl font-serif mb-6">
              About <span className="text-primary-400 italic">Nritya Hop</span>
            </h1>
            <p className="text-white/60 text-lg">
              Where rhythm, grace, and creativity come together to create
              confident, joyful performers.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Founded with Passion Section */}
      <section className="section bg-background">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left content */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-4xl md:text-5xl font-serif mb-6">
                Founded with <span className="text-primary-400 italic">Passion</span>
              </h2>
              <p className="text-white/70 mb-6">
                Nritya Hop Dance Studio was founded by{" "}
                <span className="text-white font-medium">Rupesh and Varsha</span>{" "}
                with a simple yet powerful vision — to make dance accessible,
                enjoyable, and empowering for all age groups.
              </p>
              <p className="text-white/70 mb-6">
                What started as a small passion project has grown into a
                thriving community of dancers who come together to learn, grow,
                and express themselves through movement.
              </p>
              <p className="text-white/70 mb-8">
                Our goal is simple:{" "}
                <span className="text-white font-medium italic">
                  &quot;Bringing Dance to Every Heart and Every Home.&quot;
                </span>
              </p>
              <Link href="/contact" className="btn-primary">
                Join Our Community
              </Link>
            </motion.div>

            {/* Right - Stats Grid */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-2 gap-4"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="feature-card text-center py-10"
                >
                  <div className="text-4xl md:text-5xl font-serif text-primary-400 mb-2">
                    {stat.number}
                  </div>
                  <div className="text-white/60 text-sm">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Our Values Section */}
      <section className="section bg-background-light">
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
              className="text-4xl md:text-5xl font-serif"
            >
              Our <span className="text-primary-400 italic">Values</span>
            </motion.h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="feature-card text-center py-10 px-6"
              >
                <div className="w-16 h-16 rounded-2xl bg-primary-400/10 flex items-center justify-center mx-auto mb-6">
                  <value.icon className="text-primary-400" size={28} />
                </div>
                <h3 className="text-xl font-serif text-white mb-3 italic">
                  {value.title}
                </h3>
                <p className="text-white/60 text-sm">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What We Offer Section */}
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
              What We Offer
            </motion.span>
            <motion.h2
              variants={fadeInUp}
              className="text-4xl md:text-5xl font-serif mb-4"
            >
              Dance <span className="text-primary-400 italic">Programs</span>
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-white/60 max-w-2xl mx-auto">
              From classical Indian dance forms to modern styles, we offer
              something for everyone.
            </motion.p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: "Classical Dance",
                items: ["Kathak", "Bharatanatyam", "Odissi"],
                color: "from-amber-500/20 to-orange-500/20",
              },
              {
                title: "Modern Styles",
                items: ["Hip-Hop", "Bollywood Freestyle", "Contemporary"],
                color: "from-purple-500/20 to-pink-500/20",
              },
              {
                title: "Fitness Dance",
                items: ["Zumba", "Aerobics", "Dance Fitness"],
                color: "from-green-500/20 to-teal-500/20",
              },
              {
                title: "Kids Programs",
                items: ["Kids Batch (4-8 yrs)", "Teens (9-14 yrs)", "Toddlers"],
                color: "from-blue-500/20 to-cyan-500/20",
              },
              {
                title: "Folk Dance",
                items: ["Garba", "Bhangra", "Lavani"],
                color: "from-red-500/20 to-rose-500/20",
              },
              {
                title: "Special Programs",
                items: ["Wedding Choreography", "Corporate Events", "Private Classes"],
                color: "from-indigo-500/20 to-violet-500/20",
              },
            ].map((program, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`card p-8 bg-gradient-to-br ${program.color}`}
              >
                <h3 className="text-xl font-serif text-white mb-4">
                  {program.title}
                </h3>
                <ul className="space-y-2">
                  {program.items.map((item, i) => (
                    <li
                      key={i}
                      className="text-white/70 text-sm flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Founders Section */}
      <section className="section bg-background-light">
        <div className="container-custom">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.span variants={fadeInUp} className="section-label">
              Meet Our Founders
            </motion.span>
            <motion.h2
              variants={fadeInUp}
              className="text-4xl md:text-5xl font-serif"
            >
              The <span className="text-primary-400 italic">Visionaries</span>
            </motion.h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {[
              {
                name: "Rupesh",
                role: "Co-Founder & Lead Instructor",
                image: "/images/team/rupesh.jpg",
                description:
                  "With over 8 years of experience in classical and contemporary dance, Rupesh brings technical excellence and creative vision to every class.",
              },
              {
                name: "Varsha",
                role: "Co-Founder & Creative Director",
                image: "/images/team/varsha.jpg",
                description:
                  "Varsha's passion for dance and teaching has helped shape Nritya Hop's inclusive and nurturing environment for dancers of all levels.",
              },
            ].map((founder, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="feature-card text-center p-10"
              >
                <div className="w-28 h-28 rounded-full mx-auto mb-6 overflow-hidden border-4 border-primary-400/30 relative">
                  <Image
                    src={founder.image}
                    alt={founder.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <h3 className="text-2xl font-serif text-white mb-2">
                  {founder.name}
                </h3>
                <p className="text-primary-400 text-sm mb-4">{founder.role}</p>
                <p className="text-white/60">{founder.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section bg-background">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-4xl md:text-5xl font-serif mb-6">
              Ready to Start Your{" "}
              <span className="text-primary-400 italic">Dance Journey?</span>
            </h2>
            <p className="text-white/60 text-lg mb-10">
              Join our community of passionate dancers and discover the joy of
              movement.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/contact" className="btn-primary">
                Book a Free Trial
              </Link>
              <Link href="/classes" className="btn-secondary">
                Explore Classes
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

