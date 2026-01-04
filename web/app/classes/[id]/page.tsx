"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, Users, Award, Calendar, ArrowRight } from "lucide-react";

// Classes data - same as main classes page
const classesData: Record<string, {
  id: string;
  title: string;
  category: string;
  ageGroup: string;
  description: string;
  fullDescription: string;
  level: string;
  image: string;
  duration: string;
  batchSize: string;
  schedule: string[];
  benefits: string[];
  categoryColor: string;
}> = {
  kathak: {
    id: "kathak",
    title: "Kathak",
    category: "Classical",
    ageGroup: "8+ Years",
    description:
      "Dive into the classical elegance of storytelling through rhythmic footwork and expressions.",
    fullDescription:
      "Kathak is one of the eight major forms of Indian classical dance. The origin of Kathak is traditionally attributed to the traveling bards of ancient northern India known as Kathakars or storytellers. The term Kathak is derived from the Vedic Sanskrit word Katha which means 'story', and Kathakar which means 'the one who tells a story' or 'to do with stories'. At Nritya Hop, we teach authentic Kathak with emphasis on both technical precision and emotional expression.",
    level: "Beginner to Professional",
    image: "/images/classes/kathak.jpg",
    duration: "1 hour",
    batchSize: "8-12 students",
    schedule: ["Monday & Wednesday: 5:00 PM - 6:00 PM", "Saturday: 10:00 AM - 11:00 AM"],
    benefits: [
      "Improves posture and grace",
      "Enhances rhythm and coordination",
      "Builds emotional expression",
      "Strengthens leg muscles",
      "Preserves cultural heritage",
    ],
    categoryColor: "bg-amber-500/20 text-amber-300",
  },
  bollywood: {
    id: "bollywood",
    title: "Bollywood",
    category: "Filmi",
    ageGroup: "All Ages",
    description:
      "Learn the vibrant and expressive dance style from Indian cinema.",
    fullDescription:
      "Bollywood dance is the dance form used in Indian films. It's a fusion of numerous styles including classical Indian dance forms like Kathak, folk dances, and western dance styles like jazz, hip-hop, and contemporary. At Nritya Hop, we teach choreography to the latest Bollywood hits as well as timeless classics, making it perfect for performances, weddings, and pure fun!",
    level: "All Levels",
    image: "/images/classes/bollywood.jpg",
    duration: "1 hour",
    batchSize: "10-15 students",
    schedule: ["Tuesday & Thursday: 6:00 PM - 7:00 PM", "Sunday: 11:00 AM - 12:00 PM"],
    benefits: [
      "Great cardio workout",
      "Learn trendy moves",
      "Perfect for events & weddings",
      "Boosts confidence",
      "Fun and energetic",
    ],
    categoryColor: "bg-rose-500/20 text-rose-300",
  },
  bharatanatyam: {
    id: "bharatanatyam",
    title: "Bharatanatyam",
    category: "Classical",
    ageGroup: "8+ Years",
    description:
      "Learn the ancient art of Bharatanatyam with strong technique and devotional grace.",
    fullDescription:
      "Bharatanatyam is a major form of Indian classical dance that originated in Tamil Nadu. It is one of the oldest classical dance traditions in India and is known for its grace, purity, tenderness, and sculpturesque poses. The dance form involves both nritta (pure dance) and nritya (expressive dance). Our experienced instructors guide students through the traditional Adavus (basic steps) to complex compositions.",
    level: "Beginner to Advanced",
    image: "/images/classes/bharatanatyam.jpg",
    duration: "1 hour 15 mins",
    batchSize: "6-10 students",
    schedule: ["Monday & Friday: 4:00 PM - 5:15 PM", "Saturday: 3:00 PM - 4:15 PM"],
    benefits: [
      "Develops physical stamina",
      "Enhances facial expressions",
      "Improves flexibility",
      "Spiritual connection",
      "Cultural appreciation",
    ],
    categoryColor: "bg-amber-500/20 text-amber-300",
  },
  zumba: {
    id: "zumba",
    title: "Zumba Fitness",
    category: "Fitness",
    ageGroup: "Adults",
    description:
      "Get fit while having fun! High-energy dance fitness sessions.",
    fullDescription:
      "Zumba is a fitness program that combines Latin and international music with dance moves. It incorporates interval training — alternating fast and slow rhythms — to help improve cardiovascular fitness. Our Zumba classes at Nritya Hop are designed to be fun and effective, burning calories while you dance to energetic music. Perfect for those looking to stay fit while having a great time!",
    level: "All Levels",
    image: "/images/classes/zumba.jpg",
    duration: "45 mins",
    batchSize: "15-20 students",
    schedule: ["Monday to Friday: 7:00 AM - 7:45 AM", "Tuesday & Thursday: 7:00 PM - 7:45 PM"],
    benefits: [
      "Burns 400-600 calories per session",
      "Improves cardiovascular health",
      "Tones entire body",
      "Reduces stress",
      "No dance experience needed",
    ],
    categoryColor: "bg-green-500/20 text-green-300",
  },
  kids: {
    id: "kids",
    title: "Kids Batch",
    category: "Kids",
    ageGroup: "4-12 Years",
    description:
      "Engaging and interactive dance classes designed for children.",
    fullDescription:
      "Our Kids Batch is specially designed to introduce young children to the joy of dance. Through age-appropriate movements, games, and music, children learn rhythm, coordination, and self-expression. We focus on building confidence and social skills while teaching basics of various dance forms including Bollywood, folk, and freestyle. Classes are fun, engaging, and nurturing!",
    level: "Beginner",
    image: "/images/classes/kids.jpg",
    duration: "45 mins",
    batchSize: "8-12 students",
    schedule: ["Monday & Wednesday: 4:00 PM - 4:45 PM", "Saturday: 9:00 AM - 9:45 AM"],
    benefits: [
      "Builds confidence",
      "Develops motor skills",
      "Encourages creativity",
      "Social interaction",
      "Physical fitness",
    ],
    categoryColor: "bg-pink-500/20 text-pink-300",
  },
  "hip-hop": {
    id: "hip-hop",
    title: "Hip-Hop",
    category: "Urban",
    ageGroup: "All Ages",
    description:
      "Groove to energetic beats and dynamic street-style movements.",
    fullDescription:
      "Hip-hop dance refers to street dance styles primarily performed to hip-hop music. It includes a wide range of styles notably breaking, locking, and popping which evolved in the 1970s and 80s. Our classes cover both old-school and new-school hip-hop, teaching isolations, grooves, and choreography to current hits. Perfect for those who love urban dance culture!",
    level: "Beginner to Advanced",
    image: "/images/classes/hiphop.jpg",
    duration: "1 hour",
    batchSize: "10-15 students",
    schedule: ["Tuesday & Thursday: 5:00 PM - 6:00 PM", "Sunday: 4:00 PM - 5:00 PM"],
    benefits: [
      "Full body workout",
      "Improves flexibility",
      "Builds strength",
      "Self-expression",
      "Cool choreography",
    ],
    categoryColor: "bg-purple-500/20 text-purple-300",
  },
  "semi-classical": {
    id: "semi-classical",
    title: "Semi-Classical",
    category: "Fusion",
    ageGroup: "All Ages",
    description:
      "A beautiful blend of classical grace and expressive modern movements.",
    fullDescription:
      "Semi-classical dance is a fusion that combines the elegance and technique of classical Indian dance forms with contemporary movements and Bollywood-style expressions. It's perfect for those who appreciate classical aesthetics but want more flexibility in expression. At Nritya Hop, we teach graceful choreographies that blend the best of both worlds.",
    level: "Intermediate",
    image: "/images/classes/semiclassical.jpg",
    duration: "1 hour",
    batchSize: "8-12 students",
    schedule: ["Wednesday & Friday: 6:00 PM - 7:00 PM", "Saturday: 11:00 AM - 12:00 PM"],
    benefits: [
      "Graceful movements",
      "Expressive storytelling",
      "Flexibility in style",
      "Perfect for performances",
      "Cultural fusion",
    ],
    categoryColor: "bg-indigo-500/20 text-indigo-300",
  },
  freestyle: {
    id: "freestyle",
    title: "Freestyle",
    category: "Modern",
    ageGroup: "All Ages",
    description:
      "Express yourself freely! Learn to dance to any music with creative movements.",
    fullDescription:
      "Freestyle dance is all about self-expression and creativity. In our freestyle classes, we teach you how to listen to music, understand rhythm, and create your own movements spontaneously. You'll learn various techniques and styles that you can mix and match to develop your unique dance identity. Perfect for those who want to dance at parties, events, or just for fun!",
    level: "All Levels",
    image: "/images/classes/freestyle.jpg",
    duration: "1 hour",
    batchSize: "10-15 students",
    schedule: ["Monday & Wednesday: 7:00 PM - 8:00 PM", "Sunday: 5:00 PM - 6:00 PM"],
    benefits: [
      "Develop unique style",
      "Build creativity",
      "Music interpretation",
      "Confidence boost",
      "Fun and stress relief",
    ],
    categoryColor: "bg-cyan-500/20 text-cyan-300",
  },
  bollyhop: {
    id: "bollyhop",
    title: "BollyHop",
    category: "Fusion",
    ageGroup: "Teens & Adults",
    description:
      "The ultimate fusion of Bollywood moves with Hip-Hop swag!",
    fullDescription:
      "BollyHop is an exciting fusion dance style that combines the expressive, dramatic movements of Bollywood with the urban edge and grooves of Hip-Hop. This unique style lets you experience the best of both worlds - the storytelling and emotion of Indian cinema dance with the cool, street-style swagger of Hip-Hop. At Nritya Hop, our BollyHop classes are high-energy, fun, and perfect for those who want to stand out on the dance floor!",
    level: "Beginner to Intermediate",
    image: "/images/classes/bollyhop.jpg",
    duration: "1 hour",
    batchSize: "10-15 students",
    schedule: ["Tuesday & Thursday: 7:00 PM - 8:00 PM", "Saturday: 4:00 PM - 5:00 PM"],
    benefits: [
      "Best of both worlds",
      "High-energy workout",
      "Unique choreography",
      "Great for performances",
      "Fun and trendy",
    ],
    categoryColor: "bg-orange-500/20 text-orange-300",
  },
  contemporary: {
    id: "contemporary",
    title: "Contemporary",
    category: "Western",
    ageGroup: "12+ Years",
    description:
      "Explore fluid movements and emotional expression through contemporary dance.",
    fullDescription:
      "Contemporary dance is a style of expressive dance that combines elements of several dance genres including modern, jazz, lyrical, and classical ballet. It focuses on versatility and improvisation, using unpredictable changes in rhythm, speed, and direction. At Nritya Hop, our contemporary classes emphasize musicality, emotional expression, and body awareness. Perfect for dancers who want to explore movement beyond traditional boundaries.",
    level: "Intermediate to Advanced",
    image: "/images/classes/contemporary.jpg",
    duration: "1 hour 15 mins",
    batchSize: "8-12 students",
    schedule: ["Monday & Wednesday: 6:00 PM - 7:15 PM", "Saturday: 2:00 PM - 3:15 PM"],
    benefits: [
      "Emotional expression",
      "Body awareness",
      "Creative freedom",
      "Flexibility & strength",
      "Artistic storytelling",
    ],
    categoryColor: "bg-teal-500/20 text-teal-300",
  },
};

export default function ClassDetailPage() {
  const params = useParams();
  const classId = params.id as string;
  const classData = classesData[classId];

  if (!classData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-4xl font-serif text-white mb-4">Class Not Found</h1>
          <p className="text-white/60 mb-8">
            The class you&apos;re looking for doesn&apos;t exist.
          </p>
          <Link href="/classes" className="btn-primary">
            <ArrowLeft size={18} />
            Back to Classes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[400px] flex items-end overflow-hidden bg-background">
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src={classData.image}
            alt=""
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        </div>

        <div className="relative z-10 w-full px-6 md:px-10 lg:px-16 xl:px-20 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Link
              href="/classes"
              className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-6"
            >
              <ArrowLeft size={18} />
              Back to Classes
            </Link>

            <div className="flex flex-wrap gap-3 mb-4">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${classData.categoryColor}`}>
                {classData.category}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-white/80">
                {classData.ageGroup}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-white/80">
                {classData.level}
              </span>
            </div>

            <h1 className="text-5xl md:text-6xl font-serif text-white mb-4">
              {classData.title}
            </h1>
            <p className="text-xl text-white/70 max-w-2xl">
              {classData.description}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Details Section */}
      <section className="py-16 bg-background">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-12">
              {/* About */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <h2 className="text-3xl font-serif text-white mb-6">
                  About This Class
                </h2>
                <p className="text-white/70 leading-relaxed">
                  {classData.fullDescription}
                </p>
              </motion.div>

              {/* Benefits */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <h2 className="text-3xl font-serif text-white mb-6">
                  What You&apos;ll Gain
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {classData.benefits.map((benefit, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10"
                    >
                      <div className="w-2 h-2 rounded-full bg-primary-400" />
                      <span className="text-white/80">{benefit}</span>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Schedule */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <h2 className="text-3xl font-serif text-white mb-6">
                  Class Schedule
                </h2>
                <div className="space-y-3">
                  {classData.schedule.map((time, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10"
                    >
                      <Calendar className="text-primary-400" size={20} />
                      <span className="text-white/80">{time}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="sticky top-24 space-y-6"
              >
                {/* Quick Info Card */}
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
                  <h3 className="text-xl font-serif text-white">Class Details</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary-400/10 flex items-center justify-center">
                        <Clock className="text-primary-400" size={20} />
                      </div>
                      <div>
                        <p className="text-white/50 text-sm">Duration</p>
                        <p className="text-white font-medium">{classData.duration}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary-400/10 flex items-center justify-center">
                        <Users className="text-primary-400" size={20} />
                      </div>
                      <div>
                        <p className="text-white/50 text-sm">Batch Size</p>
                        <p className="text-white font-medium">{classData.batchSize}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary-400/10 flex items-center justify-center">
                        <Award className="text-primary-400" size={20} />
                      </div>
                      <div>
                        <p className="text-white/50 text-sm">Level</p>
                        <p className="text-white font-medium">{classData.level}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CTA Card */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-primary-400/20 to-primary-400/5 border border-primary-400/20 space-y-4">
                  <h3 className="text-xl font-serif text-white">
                    Ready to Start?
                  </h3>
                  <p className="text-white/60 text-sm">
                    Book a free trial class and experience the joy of {classData.title}!
                  </p>
                  <Link
                    href={`/contact?class=${encodeURIComponent(classData.title)}`}
                    className="btn-primary w-full justify-center"
                  >
                    Book Free Trial
                    <ArrowRight size={18} />
                  </Link>
                  <a
                    href="tel:+917977580785"
                    className="btn-secondary w-full justify-center"
                  >
                    Call +91 7977580785
                  </a>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Other Classes CTA */}
      <section className="py-16 bg-background-light">
        <div className="container-custom text-center">
          <h2 className="text-3xl font-serif text-white mb-4">
            Explore Other Classes
          </h2>
          <p className="text-white/60 mb-8">
            Discover more dance styles and find your perfect match
          </p>
          <Link href="/classes" className="btn-primary">
            View All Classes
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}

