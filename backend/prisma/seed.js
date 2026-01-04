/**
 * Nritya Hop Dance Studio - Database Seed Script
 * 
 * Data sourced from: https://nrityahop.com/
 * 
 * This script seeds the database with:
 * - Admin user
 * - Instructors (Rupesh & Varsha - founders)
 * - Dance styles and classes offered
 * - Sample batches (schedules to be updated by admin)
 */

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting Nritya Hop database seed...\n");
  console.log("📍 Data sourced from: https://nrityahop.com/\n");

  // ============================================
  // 1. CREATE ADMIN USER
  // ============================================
  console.log("Creating admin user...");
  const adminPassword = await bcrypt.hash("admin123", 12);
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@nrityahop.com" },
    update: {},
    create: {
      email: "admin@nrityahop.com",
      password: adminPassword,
      firstName: "Admin",
      lastName: "User",
      phone: "+917977580785",
      role: "ADMIN",
      status: "ACTIVE",
    },
  });
  console.log(`✅ Admin created: ${adminUser.email}`);

  // ============================================
  // 2. CREATE INSTRUCTORS (Founders from website)
  // ============================================
  console.log("\nCreating instructors (founders)...");
  const instructorPassword = await bcrypt.hash("instructor123", 12);

  // Rupesh - Co-founder
  const rupeshUser = await prisma.user.upsert({
    where: { email: "rupesh@nrityahop.com" },
    update: {},
    create: {
      email: "rupesh@nrityahop.com",
      password: instructorPassword,
      firstName: "Rupesh",
      lastName: "Sharma",
      phone: "+917977580785",
      role: "INSTRUCTOR",
      status: "ACTIVE",
      instructor: {
        create: {
          bio: "Co-founder of Nritya Hop Dance Studio. Expert in Hip-Hop, Kathak, BollyHop, and Bollywood. Passionate about making dance accessible and enjoyable for all ages.",
          experience: 10,
          qualifications: "Visharad in Kathak, Certified Dance Instructor",
          specializations: JSON.stringify(["Hip-Hop", "Kathak", "BollyHop", "Bollywood", "Semi-Classical", "Freestyle"]),
        },
      },
    },
    include: { instructor: true },
  });
  console.log(`✅ Instructor: ${rupeshUser.firstName} ${rupeshUser.lastName} (Co-founder)`);

  // Varsha - Co-founder
  const varshaUser = await prisma.user.upsert({
    where: { email: "varsha@nrityahop.com" },
    update: {},
    create: {
      email: "varsha@nrityahop.com",
      password: instructorPassword,
      firstName: "Varsha",
      lastName: "Sharma",
      phone: "+918591571953",
      role: "INSTRUCTOR",
      status: "ACTIVE",
      instructor: {
        create: {
          bio: "Co-founder of Nritya Hop Dance Studio. Specializes in Bharatanatyam, Zumba, BollyBeats Fitness, and Kids/Toddler programs. Dedicated to nurturing young dancers.",
          experience: 8,
          qualifications: "Arangetram in Bharatanatyam, Certified Zumba Instructor",
          specializations: JSON.stringify(["Bharatanatyam", "Zumba", "BollyBeats Fitness", "Kid's Batch", "Toddler Batch", "Gymnastics"]),
        },
      },
    },
    include: { instructor: true },
  });
  console.log(`✅ Instructor: ${varshaUser.firstName} ${varshaUser.lastName} (Co-founder)`);

  // ============================================
  // 3. CREATE DANCE STYLES (From nrityahop.com)
  // ============================================
  console.log("\nCreating dance styles...");

  const danceStyles = [
    // Classical
    { name: "Kathak", slug: "kathak", category: "CLASSICAL", description: "Dive into the classical elegance of storytelling through rhythmic footwork and expressions." },
    { name: "Bharatanatyam", slug: "bharatanatyam", category: "CLASSICAL", description: "Learn the ancient art of Bharatnatyam with strong technique and devotional grace." },
    { name: "Semi-Classical", slug: "semi-classical", category: "CLASSICAL", description: "Blend of classical grace and expressive movements in our Semi-Classical dance classes." },

    // Urban/Modern
    { name: "Hip-Hop", slug: "hip-hop", category: "URBAN", description: "Groove to energetic beats and dynamic street-style movements in our Hip-Hop classes." },
    { name: "BollyHop", slug: "bollyhop", category: "FUSION", description: "A perfect mix of Bollywood swag and Hip-Hop moves to keep you dancing with joy." },
    { name: "Freestyle", slug: "freestyle", category: "FUSION", description: "Express yourself freely with energetic moves and your personal dance style." },
    { name: "Contemporary", slug: "contemporary", category: "MODERN", description: "Modern dance form focusing on fluid movements and emotional expression." },

    // Bollywood
    { name: "Intermediate Bollywood", slug: "intermediate-bollywood", category: "FILMI", description: "Level up your dance with advanced Bollywood choreography and expressions." },

    // Fitness
    { name: "BollyBeats Fitness", slug: "bollybeats", category: "FITNESS", description: "A rhythm-packed cardio workout blending Bollywood music and dance movements." },
    { name: "Zumba", slug: "zumba", category: "FITNESS", description: "High-energy dance fitness combining Latin rhythms with easy-to-follow moves." },
    { name: "Gymnastics", slug: "gymnastics", category: "FITNESS", description: "Build strength, agility, and body control through professional gymnastics training." },

    // Kids
    { name: "Kid's Batch", slug: "kids-batch", category: "KIDS", description: "Engaging and interactive dance classes for kids to build rhythm and confidence." },
    { name: "Toddler Batch", slug: "toddler-batch", category: "KIDS", description: "Playful movement classes tailored for toddlers to develop motor skills and creativity." },

    // Others
    { name: "Karate", slug: "karate", category: "MARTIAL_ARTS", description: "Train your mind and body with disciplined Karate sessions for all age groups." },
    { name: "Dance Design by Salsa", slug: "salsa", category: "LATIN", description: "A vibrant dance experience focusing on salsa footwork, partner coordination, and energetic choreography." },
  ];

  for (const style of danceStyles) {
    await prisma.danceStyle.upsert({
      where: { slug: style.slug },
      update: style,
      create: style,
    });
  }
  console.log(`✅ Created ${danceStyles.length} dance styles`);

  // ============================================
  // 4. CREATE CLASSES (From nrityahop.com programs)
  // ============================================
  console.log("\nCreating classes...");

  // Fetch dance styles for reference
  const styleMap = {};
  for (const style of danceStyles) {
    const s = await prisma.danceStyle.findUnique({ where: { slug: style.slug } });
    styleMap[style.slug] = s;
  }

  const classes = [
    // Classical
    { name: "Kathak", danceStyleId: styleMap["kathak"].id, level: "All Levels", ageGroup: "8+ Years", duration: 60 },
    { name: "Bharatanatyam", danceStyleId: styleMap["bharatanatyam"].id, level: "All Levels", ageGroup: "8+ Years", duration: 60 },
    { name: "Semi-Classical", danceStyleId: styleMap["semi-classical"].id, level: "All Levels", ageGroup: "All Ages", duration: 60 },

    // Urban/Modern
    { name: "Hip-Hop", danceStyleId: styleMap["hip-hop"].id, level: "All Levels", ageGroup: "All Ages", duration: 60 },
    { name: "BollyHop", danceStyleId: styleMap["bollyhop"].id, level: "All Levels", ageGroup: "All Ages", duration: 60 },
    { name: "Freestyle", danceStyleId: styleMap["freestyle"].id, level: "All Levels", ageGroup: "All Ages", duration: 60 },
    { name: "Contemporary", danceStyleId: styleMap["contemporary"].id, level: "All Levels", ageGroup: "All Ages", duration: 60 },

    // Bollywood
    { name: "Intermediate Bollywood", danceStyleId: styleMap["intermediate-bollywood"].id, level: "Intermediate", ageGroup: "All Ages", duration: 60 },

    // Fitness
    { name: "BollyBeats Fitness", danceStyleId: styleMap["bollybeats"].id, level: "All Levels", ageGroup: "Adults", duration: 45 },
    { name: "Zumba", danceStyleId: styleMap["zumba"].id, level: "All Levels", ageGroup: "Adults", duration: 45 },
    { name: "Gymnastics", danceStyleId: styleMap["gymnastics"].id, level: "All Levels", ageGroup: "All Ages", duration: 60 },

    // Kids
    { name: "Kid's Batch", danceStyleId: styleMap["kids-batch"].id, level: "Beginner", ageGroup: "5-12 Years", duration: 45 },
    { name: "Toddler Batch", danceStyleId: styleMap["toddler-batch"].id, level: "Beginner", ageGroup: "2-4 Years", duration: 30 },

    // Others
    { name: "Karate", danceStyleId: styleMap["karate"].id, level: "All Levels", ageGroup: "All Ages", duration: 60 },
    { name: "Dance Design by Salsa", danceStyleId: styleMap["salsa"].id, level: "All Levels", ageGroup: "Adults", duration: 60 },
  ];

  const createdClasses = [];
  for (const classData of classes) {
    const created = await prisma.class.create({ data: classData });
    createdClasses.push(created);
  }
  console.log(`✅ Created ${classes.length} classes`);

  // ============================================
  // 5. CREATE SAMPLE NOTIFICATIONS
  // ============================================
  console.log("\nCreating sample notifications...");

  const notifications = [
    { userId: adminUser.id, type: "SYSTEM", title: "Welcome to Nritya Hop Admin", message: "Your admin portal is ready. Add batches and start enrolling students!", isRead: false },
    { userId: rupeshUser.id, type: "SYSTEM", title: "Welcome Instructor!", message: "Your instructor account is set up. You can view your assigned classes and students.", isRead: false },
    { userId: varshaUser.id, type: "SYSTEM", title: "Welcome Instructor!", message: "Your instructor account is set up. You can view your assigned classes and students.", isRead: false },
  ];

  for (const notif of notifications) {
    await prisma.notification.create({ data: notif });
  }
  console.log(`✅ Created ${notifications.length} notifications`);

  // ============================================
  // SUMMARY
  // ============================================
  console.log("\n" + "=".repeat(50));
  console.log("🎉 Database seeded successfully!");
  console.log("=".repeat(50));
  console.log("\n📋 Summary:");
  console.log(`   • 1 Admin user`);
  console.log(`   • 2 Instructors (Rupesh & Varsha)`);
  console.log(`   • ${danceStyles.length} Dance styles`);
  console.log(`   • ${classes.length} Classes`);
  console.log(`   • 0 Batches (Admin to create with actual schedules)`);
  console.log(`   • 0 Students (Will register via app)`);
  console.log("\n🔐 Login Credentials:");
  console.log("   Admin: admin@nrityahop.com / admin123");
  console.log("   Instructor: rupesh@nrityahop.com / instructor123");
  console.log("   Instructor: varsha@nrityahop.com / instructor123");
  console.log("\n📍 Studio Address:");
  console.log("   1st Floor, Sabari Samriddhi, 105/106");
  console.log("   Behind ST Bus Stop, Near Ratna Departmental Store");
  console.log("   Opp. Union Park, Maitri Park, Chembur");
  console.log("   Mumbai - 400071");
  console.log("\n📞 Contact: +91-7977580785, +91-8591571953");
  console.log("📧 Email: avisonu121203@gmail.com");
  console.log("\n⚠️  Note: Batches need to be created by admin with actual schedules.");
  console.log("=".repeat(50) + "\n");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
