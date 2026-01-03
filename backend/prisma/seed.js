const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...\n");

  // ============================================
  // 1. CREATE ADMIN USER
  // ============================================
  console.log("Creating admin user...");
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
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
  console.log(`✅ Admin created: ${admin.email}`);

  // ============================================
  // 2. CREATE INSTRUCTORS
  // ============================================
  console.log("\nCreating instructors...");
  
  const instructorPassword = await bcrypt.hash("instructor123", 12);
  
  const rupesh = await prisma.user.upsert({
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
          bio: "Founder and lead instructor at Nritya Hop with over 10 years of experience in Kathak and Bollywood dance.",
          experience: 10,
          qualifications: "Visharad in Kathak, Certified Zumba Instructor",
          specializations: JSON.stringify(["Kathak", "Bollywood", "Semi-Classical"]),
        },
      },
    },
    include: { instructor: true },
  });
  console.log(`✅ Instructor created: ${rupesh.firstName} ${rupesh.lastName}`);

  const varsha = await prisma.user.upsert({
    where: { email: "varsha@nrityahop.com" },
    update: {},
    create: {
      email: "varsha@nrityahop.com",
      password: instructorPassword,
      firstName: "Varsha",
      lastName: "Sharma",
      phone: "+919876543210",
      role: "INSTRUCTOR",
      status: "ACTIVE",
      instructor: {
        create: {
          bio: "Co-founder of Nritya Hop specializing in Bharatanatyam and Kids dance programs.",
          experience: 8,
          qualifications: "Arangetram in Bharatanatyam, Early Childhood Dance Certification",
          specializations: JSON.stringify(["Bharatanatyam", "Kids Dance", "Folk"]),
        },
      },
    },
    include: { instructor: true },
  });
  console.log(`✅ Instructor created: ${varsha.firstName} ${varsha.lastName}`);

  // ============================================
  // 3. CREATE DANCE STYLES
  // ============================================
  console.log("\nCreating dance styles...");
  
  const danceStyles = [
    { name: "Kathak", slug: "kathak", category: "CLASSICAL", description: "Classical North Indian dance form known for storytelling through footwork and expressions." },
    { name: "Bharatanatyam", slug: "bharatanatyam", category: "CLASSICAL", description: "Ancient South Indian classical dance with intricate footwork and expressive gestures." },
    { name: "Bollywood", slug: "bollywood", category: "FILMI", description: "Vibrant and energetic dance style from Indian cinema." },
    { name: "Semi-Classical", slug: "semi-classical", category: "FUSION", description: "A blend of classical grace with contemporary movements." },
    { name: "Hip-Hop", slug: "hip-hop", category: "URBAN", description: "Dynamic street dance style with grooves and isolations." },
    { name: "Zumba", slug: "zumba", category: "FITNESS", description: "Dance fitness program combining Latin rhythms with cardio." },
    { name: "Kids Dance", slug: "kids", category: "KIDS", description: "Fun and engaging dance program for children." },
    { name: "Freestyle", slug: "freestyle", category: "FUSION", description: "Express yourself freely with creative movements." },
  ];

  for (const style of danceStyles) {
    await prisma.danceStyle.upsert({
      where: { slug: style.slug },
      update: {},
      create: style,
    });
  }
  console.log(`✅ Created ${danceStyles.length} dance styles`);

  // ============================================
  // 4. CREATE CLASSES
  // ============================================
  console.log("\nCreating classes...");
  
  const kathakStyle = await prisma.danceStyle.findUnique({ where: { slug: "kathak" } });
  const bollywoodStyle = await prisma.danceStyle.findUnique({ where: { slug: "bollywood" } });
  const bharatanatyamStyle = await prisma.danceStyle.findUnique({ where: { slug: "bharatanatyam" } });
  const zumbaStyle = await prisma.danceStyle.findUnique({ where: { slug: "zumba" } });
  const kidsStyle = await prisma.danceStyle.findUnique({ where: { slug: "kids" } });
  const hipHopStyle = await prisma.danceStyle.findUnique({ where: { slug: "hip-hop" } });

  const classes = [
    { name: "Kathak Beginners", danceStyleId: kathakStyle.id, level: "Beginner", ageGroup: "8+ Years", duration: 60 },
    { name: "Kathak Intermediate", danceStyleId: kathakStyle.id, level: "Intermediate", ageGroup: "12+ Years", duration: 75 },
    { name: "Bollywood Basics", danceStyleId: bollywoodStyle.id, level: "All Levels", ageGroup: "All Ages", duration: 60 },
    { name: "Bharatanatyam Foundation", danceStyleId: bharatanatyamStyle.id, level: "Beginner", ageGroup: "8+ Years", duration: 60 },
    { name: "Zumba Fitness", danceStyleId: zumbaStyle.id, level: "All Levels", ageGroup: "Adults", duration: 45 },
    { name: "Kids Dance (4-7 years)", danceStyleId: kidsStyle.id, level: "Beginner", ageGroup: "4-7 Years", duration: 45 },
    { name: "Kids Dance (8-12 years)", danceStyleId: kidsStyle.id, level: "Beginner", ageGroup: "8-12 Years", duration: 60 },
    { name: "Hip-Hop Groove", danceStyleId: hipHopStyle.id, level: "Beginner", ageGroup: "All Ages", duration: 60 },
  ];

  const createdClasses = [];
  for (const classData of classes) {
    const created = await prisma.class.create({ data: classData });
    createdClasses.push(created);
  }
  console.log(`✅ Created ${classes.length} classes`);

  // ============================================
  // 5. CREATE BATCHES
  // ============================================
  console.log("\nCreating batches...");

  const rupeshInstructor = await prisma.instructor.findUnique({ where: { userId: rupesh.id } });
  const varshaInstructor = await prisma.instructor.findUnique({ where: { userId: varsha.id } });

  const batches = [
    {
      name: "Kathak Beginners - Morning",
      classId: createdClasses[0].id,
      instructorId: rupeshInstructor.id,
      days: JSON.stringify(["MONDAY", "WEDNESDAY", "FRIDAY"]),
      startTime: "10:00",
      endTime: "11:00",
      maxStudents: 12,
      monthlyFee: 2500,
    },
    {
      name: "Kathak Beginners - Evening",
      classId: createdClasses[0].id,
      instructorId: rupeshInstructor.id,
      days: JSON.stringify(["TUESDAY", "THURSDAY", "SATURDAY"]),
      startTime: "18:00",
      endTime: "19:00",
      maxStudents: 12,
      monthlyFee: 2500,
    },
    {
      name: "Bollywood - Evening",
      classId: createdClasses[2].id,
      instructorId: rupeshInstructor.id,
      days: JSON.stringify(["MONDAY", "WEDNESDAY"]),
      startTime: "19:00",
      endTime: "20:00",
      maxStudents: 15,
      monthlyFee: 2000,
    },
    {
      name: "Bharatanatyam - Morning",
      classId: createdClasses[3].id,
      instructorId: varshaInstructor.id,
      days: JSON.stringify(["TUESDAY", "THURSDAY", "SATURDAY"]),
      startTime: "09:00",
      endTime: "10:00",
      maxStudents: 10,
      monthlyFee: 2500,
    },
    {
      name: "Zumba - Morning",
      classId: createdClasses[4].id,
      instructorId: varshaInstructor.id,
      days: JSON.stringify(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"]),
      startTime: "07:00",
      endTime: "07:45",
      maxStudents: 20,
      monthlyFee: 1500,
    },
    {
      name: "Kids Dance (4-7) - Saturday",
      classId: createdClasses[5].id,
      instructorId: varshaInstructor.id,
      days: JSON.stringify(["SATURDAY"]),
      startTime: "11:00",
      endTime: "11:45",
      maxStudents: 10,
      monthlyFee: 1500,
    },
  ];

  for (const batch of batches) {
    await prisma.batch.create({ data: batch });
  }
  console.log(`✅ Created ${batches.length} batches`);

  // ============================================
  // 6. CREATE SAMPLE STUDENTS
  // ============================================
  console.log("\nCreating sample students...");
  
  const studentPassword = await bcrypt.hash("student123", 12);
  
  const sampleStudents = [
    { email: "priya@example.com", firstName: "Priya", lastName: "Patel", phone: "+919876543211" },
    { email: "rahul@example.com", firstName: "Rahul", lastName: "Sharma", phone: "+919876543212" },
    { email: "sneha@example.com", firstName: "Sneha", lastName: "Gupta", phone: "+919876543213" },
    { email: "amit@example.com", firstName: "Amit", lastName: "Kumar", phone: "+919876543214" },
    { email: "ananya@example.com", firstName: "Ananya", lastName: "Singh", phone: "+919876543215" },
  ];

  for (const studentData of sampleStudents) {
    await prisma.user.upsert({
      where: { email: studentData.email },
      update: {},
      create: {
        ...studentData,
        password: studentPassword,
        role: "STUDENT",
        status: "ACTIVE",
        student: {
          create: {},
        },
      },
    });
  }
  console.log(`✅ Created ${sampleStudents.length} sample students`);

  // ============================================
  // 7. CREATE SETTINGS
  // ============================================
  console.log("\nCreating settings...");
  
  const settings = [
    { key: "studio_name", value: "Nritya Hop Dance Studio", description: "Name of the dance studio" },
    { key: "studio_phone", value: "+917977580785", description: "Primary contact number" },
    { key: "studio_email", value: "info@nrityahop.com", description: "Primary email address" },
    { key: "studio_address", value: "Mumbai, Maharashtra, India", description: "Studio address" },
    { key: "studio_hours", value: "Mon-Sat: 9AM-9PM, Sun: 10AM-6PM", description: "Operating hours" },
  ];

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }
  console.log(`✅ Created ${settings.length} settings`);

  console.log("\n🎉 Database seeding completed successfully!\n");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("📧 Admin Login:");
  console.log("   Email: admin@nrityahop.com");
  console.log("   Password: admin123");
  console.log("");
  console.log("📧 Instructor Logins:");
  console.log("   Email: rupesh@nrityahop.com / varsha@nrityahop.com");
  console.log("   Password: instructor123");
  console.log("");
  console.log("📧 Sample Student Login:");
  console.log("   Email: priya@example.com");
  console.log("   Password: student123");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

