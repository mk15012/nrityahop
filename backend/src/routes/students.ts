import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import prisma from "../utils/prisma";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);

// ============================================
// GET ALL STUDENTS
// ============================================

router.get("/", authorize("ADMIN", "INSTRUCTOR"), async (req: Request, res: Response) => {
  try {
    const { search, batchId, page = 1, limit = 20 } = req.query;

    const where: any = {};

    if (search) {
      where.user = {
        OR: [
          { firstName: { contains: search as string, mode: "insensitive" } },
          { lastName: { contains: search as string, mode: "insensitive" } },
          { email: { contains: search as string, mode: "insensitive" } },
        ],
      };
    }

    if (batchId) {
      where.enrollments = {
        some: { batchId: parseInt(batchId as string) },
      };
    }

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
              profileImage: true,
              status: true,
            },
          },
          enrollments: {
            include: {
              batch: {
                include: {
                  class: true,
                },
              },
            },
          },
          _count: {
            select: { attendance: true },
          },
        },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { createdAt: "desc" },
      }),
      prisma.student.count({ where }),
    ]);

    res.json({
      students,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Get students error:", error);
    res.status(500).json({ error: "Failed to get students" });
  }
});

// ============================================
// GET STUDENT BY ID
// ============================================

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            dateOfBirth: true,
            gender: true,
            address: true,
            city: true,
            profileImage: true,
            status: true,
            createdAt: true,
          },
        },
        enrollments: {
          include: {
            batch: {
              include: {
                class: {
                  include: { danceStyle: true },
                },
                instructor: {
                  include: {
                    user: {
                      select: { firstName: true, lastName: true },
                    },
                  },
                },
              },
            },
          },
        },
        subscriptions: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
        attendance: {
          orderBy: { date: "desc" },
          take: 30,
          include: {
            batch: {
              include: { class: true },
            },
          },
        },
      },
    });

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.json({ student });
  } catch (error) {
    console.error("Get student error:", error);
    res.status(500).json({ error: "Failed to get student" });
  }
});

// ============================================
// CREATE STUDENT (Admin only)
// ============================================

router.post(
  "/",
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const { email, password, firstName, lastName, phone, guardianName, guardianPhone, dateOfBirth } = req.body;

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: "Email already in use" });
      }

      const bcrypt = require("bcryptjs");
      const hashedPassword = await bcrypt.hash(password || "student123", 12);

      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          firstName,
          lastName,
          phone,
          role: "STUDENT",
          status: "ACTIVE",
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
          student: {
            create: {
              guardianName: guardianName || null,
              guardianPhone: guardianPhone || null,
            },
          },
        },
      });

      // Fetch the created student
      const student = await prisma.student.findUnique({
        where: { userId: user.id },
        include: { user: true },
      });

      res.status(201).json({ message: "Student created successfully", student });
    } catch (error) {
      console.error("Create student error:", error);
      res.status(500).json({ error: "Failed to create student" });
    }
  }
);

// ============================================
// DELETE STUDENT (Admin only)
// ============================================

router.delete(
  "/:id",
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);

      const student = await prisma.student.findUnique({
        where: { id },
        include: {
          enrollments: { where: { status: "ACTIVE" } },
          user: true,
        },
      });

      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      if (student.enrollments.length > 0) {
        // Soft delete - deactivate user
        await prisma.user.update({
          where: { id: student.userId },
          data: { status: "INACTIVE" },
        });
        return res.json({ message: "Student deactivated (has active enrollments)" });
      }

      // Hard delete if no active enrollments
      await prisma.student.delete({ where: { id } });
      await prisma.user.delete({ where: { id: student.userId } });
      
      res.json({ message: "Student deleted successfully" });
    } catch (error) {
      console.error("Delete student error:", error);
      res.status(500).json({ error: "Failed to delete student" });
    }
  }
);

// ============================================
// UPDATE STUDENT
// ============================================

router.put(
  "/:id",
  authorize("ADMIN", "STAFF"),
  [
    body("guardianName").optional().trim(),
    body("guardianPhone").optional().trim(),
    body("guardianEmail").optional().isEmail(),
    body("emergencyContact").optional().trim(),
    body("emergencyContactPhone").optional().trim(),
    body("medicalConditions").optional().trim(),
    body("allergies").optional().trim(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const id = parseInt(req.params.id);

      const student = await prisma.student.update({
        where: { id },
        data: req.body,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      });

      res.json({ message: "Student updated successfully", student });
    } catch (error) {
      console.error("Update student error:", error);
      res.status(500).json({ error: "Failed to update student" });
    }
  }
);

// ============================================
// GET STUDENT ATTENDANCE SUMMARY
// ============================================

router.get("/:id/attendance-summary", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { month, year } = req.query;

    const startDate = new Date(Number(year) || new Date().getFullYear(), Number(month) - 1 || new Date().getMonth(), 1);
    const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);

    const attendance = await prisma.attendance.groupBy({
      by: ["status"],
      where: {
        studentId: id,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      _count: true,
    });

    const summary = {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
      total: 0,
    };

    attendance.forEach((a) => {
      summary[a.status.toLowerCase() as keyof typeof summary] = a._count;
      summary.total += a._count;
    });

    summary.present += summary.late; // Late counts as present

    res.json({
      summary,
      period: {
        month: startDate.getMonth() + 1,
        year: startDate.getFullYear(),
      },
    });
  } catch (error) {
    console.error("Get attendance summary error:", error);
    res.status(500).json({ error: "Failed to get attendance summary" });
  }
});

// ============================================
// GET MY SCHEDULE (for logged-in student)
// NOTE: This must be BEFORE /:id/schedule to avoid "me" being parsed as an ID
// ============================================

router.get("/me/schedule", async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { day } = req.query;

    // First get the student record for this user
    const student = await prisma.student.findUnique({
      where: { userId: userId },
    });

    if (!student) {
      // Return empty schedule if student record doesn't exist yet
      return res.json({ schedule: [] });
    }

    // Get all active enrollments with batch and class details
    const enrollments = await prisma.enrollment.findMany({
      where: {
        studentId: student.id,
        status: "ACTIVE",
      },
      include: {
        batch: {
          include: {
            class: {
              include: {
                danceStyle: true,
              },
            },
            instructor: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    // Transform to schedule format
    let schedule = enrollments.map((enrollment) => {
      const batch = enrollment.batch;
      const days = JSON.parse(batch.days || "[]");
      
      return {
        id: batch.id,
        name: batch.class.danceStyle.name,
        className: batch.class.name,
        category: batch.class.danceStyle.category,
        instructor: `${batch.instructor.user.firstName} ${batch.instructor.user.lastName}`,
        startTime: batch.startTime,
        endTime: batch.endTime,
        days: days,
        level: batch.class.level,
        duration: batch.class.duration,
      };
    });

    // Filter by day if specified
    if (day) {
      const dayUpper = (day as string).toUpperCase();
      schedule = schedule.filter((cls) => cls.days.includes(dayUpper));
    }

    // Sort by start time
    schedule.sort((a, b) => {
      const timeA = a.startTime.replace(":", "");
      const timeB = b.startTime.replace(":", "");
      return parseInt(timeA) - parseInt(timeB);
    });

    // Format times to 12-hour format
    const formatTime = (time: string) => {
      const [hours, minutes] = time.split(":");
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? "PM" : "AM";
      const hour12 = hour % 12 || 12;
      return `${hour12}:${minutes} ${ampm}`;
    };

    const formattedSchedule = schedule.map((cls) => ({
      ...cls,
      time: formatTime(cls.startTime),
      startTime: formatTime(cls.startTime),
      endTime: formatTime(cls.endTime),
    }));

    res.json({ schedule: formattedSchedule });
  } catch (error) {
    console.error("Get my schedule error:", error);
    res.status(500).json({ error: "Failed to get schedule" });
  }
});

// ============================================
// GET MY DASHBOARD STATS (for logged-in student)
// ============================================

router.get("/me/dashboard", async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;

    // Get student record
    const student = await prisma.student.findUnique({
      where: { userId: userId },
    });

    if (!student) {
      return res.json({
        enrolledClasses: 0,
        attendancePercent: 0,
        classesThisMonth: 0,
        duePayment: 0,
        monthsEnrolled: 0,
        upcomingClasses: [],
        recentAttendance: [],
      });
    }

    // Get enrollment count
    const enrollmentCount = await prisma.enrollment.count({
      where: {
        studentId: student.id,
        status: "ACTIVE",
      },
    });

    // Calculate months enrolled (from earliest enrollment or student creation)
    const earliestEnrollment = await prisma.enrollment.findFirst({
      where: { studentId: student.id },
      orderBy: { createdAt: "asc" },
    });
    
    let monthsEnrolled = 0;
    if (earliestEnrollment) {
      const enrollmentDate = new Date(earliestEnrollment.createdAt);
      const now = new Date();
      monthsEnrolled = Math.max(1, Math.floor(
        (now.getTime() - enrollmentDate.getTime()) / (1000 * 60 * 60 * 24 * 30)
      ));
    }

    // Get enrollments with batch details for upcoming classes
    const enrollments = await prisma.enrollment.findMany({
      where: {
        studentId: student.id,
        status: "ACTIVE",
      },
      include: {
        batch: {
          include: {
            class: {
              include: {
                danceStyle: true,
              },
            },
            instructor: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    // Build upcoming classes list (today and next few days)
    const upcomingClasses: any[] = [];
    const dayNames = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
    const today = new Date();
    
    for (let i = 0; i < 7 && upcomingClasses.length < 5; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() + i);
      const dayName = dayNames[checkDate.getDay()];
      
      for (const enrollment of enrollments) {
        const batch = enrollment.batch;
        const batchDays = JSON.parse(batch.days || "[]");
        
        if (batchDays.includes(dayName)) {
          const [hours, minutes] = batch.startTime.split(":");
          const hour = parseInt(hours);
          const ampm = hour >= 12 ? "PM" : "AM";
          const hour12 = hour % 12 || 12;
          const timeStr = `${hour12}:${minutes} ${ampm}`;
          
          let dateLabel = "";
          if (i === 0) dateLabel = "Today";
          else if (i === 1) dateLabel = "Tomorrow";
          else dateLabel = checkDate.toLocaleDateString("en-US", { weekday: "short" });
          
          upcomingClasses.push({
            time: `${dateLabel}, ${timeStr}`,
            name: batch.class.danceStyle.name,
            instructor: batch.instructor.user.firstName,
            room: "Studio A",
          });
          
          if (upcomingClasses.length >= 5) break;
        }
      }
    }

    // Get attendance stats for this month
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        studentId: student.id,
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
      include: {
        batch: {
          include: {
            class: {
              include: {
                danceStyle: true,
              },
            },
          },
        },
      },
      orderBy: {
        date: "desc",
      },
      take: 10,
    });

    const totalAttendance = attendanceRecords.length;
    const presentCount = attendanceRecords.filter(
      (a) => a.status === "PRESENT" || a.status === "LATE"
    ).length;
    const attendancePercent = totalAttendance > 0 
      ? Math.round((presentCount / totalAttendance) * 100) 
      : 0;

    // Format recent attendance
    const recentAttendance = attendanceRecords.slice(0, 5).map((record) => ({
      date: record.date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      class: record.batch.class.danceStyle.name,
      status: record.status.toLowerCase(),
    }));

    // Get due payments (simplified - could be enhanced with actual subscription logic)
    const duePayment = 0; // Would need payment/subscription logic

    res.json({
      enrolledClasses: enrollmentCount,
      attendancePercent,
      classesThisMonth: presentCount,
      duePayment,
      monthsEnrolled,
      upcomingClasses,
      recentAttendance,
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    res.status(500).json({ error: "Failed to get dashboard stats" });
  }
});

// ============================================
// GET MY ATTENDANCE HISTORY
// ============================================

router.get("/me/attendance-history", async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;

    const student = await prisma.student.findUnique({
      where: { userId },
    });

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const history = await prisma.attendance.findMany({
      where: { studentId: student.id },
      include: {
        batch: {
          include: {
            class: {
              include: { danceStyle: true },
            },
            instructor: {
              include: {
                user: { select: { firstName: true, lastName: true } },
              },
            },
          },
        },
      },
      orderBy: { date: "desc" },
      take: 50,
    });

    res.json({ history });
  } catch (error) {
    console.error("Get attendance history error:", error);
    res.status(500).json({ error: "Failed to get attendance history" });
  }
});

// ============================================
// GET MY PAYMENTS
// ============================================

router.get("/me/payments", async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;

    const payments = await prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    res.json({ payments });
  } catch (error) {
    console.error("Get payments error:", error);
    res.status(500).json({ error: "Failed to get payments" });
  }
});

// ============================================
// GET STUDENT SCHEDULE FOR A SPECIFIC DAY
// ============================================

router.get("/:id/schedule", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { day } = req.query; // MONDAY, TUESDAY, etc.

    // Get all active enrollments for this student with batch and class details
    const enrollments = await prisma.enrollment.findMany({
      where: {
        studentId: id,
        status: "ACTIVE",
      },
      include: {
        batch: {
          include: {
            class: {
              include: {
                danceStyle: true,
              },
            },
            instructor: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    // Filter by day if specified
    let schedule = enrollments.map((enrollment) => {
      const batch = enrollment.batch;
      const days = JSON.parse(batch.days || "[]");
      
      return {
        id: batch.id,
        name: batch.class.danceStyle.name,
        className: batch.class.name,
        category: batch.class.danceStyle.category,
        instructor: `${batch.instructor.user.firstName} ${batch.instructor.user.lastName}`,
        startTime: batch.startTime,
        endTime: batch.endTime,
        days: days,
        level: batch.class.level,
        duration: batch.class.duration,
      };
    });

    // If day is specified, filter classes for that day
    if (day) {
      const dayUpper = (day as string).toUpperCase();
      schedule = schedule.filter((cls) => cls.days.includes(dayUpper));
    }

    // Sort by start time
    schedule.sort((a, b) => {
      const timeA = a.startTime.replace(":", "");
      const timeB = b.startTime.replace(":", "");
      return parseInt(timeA) - parseInt(timeB);
    });

    // Format times to 12-hour format
    const formatTime = (time: string) => {
      const [hours, minutes] = time.split(":");
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? "PM" : "AM";
      const hour12 = hour % 12 || 12;
      return `${hour12}:${minutes} ${ampm}`;
    };

    const formattedSchedule = schedule.map((cls) => ({
      ...cls,
      time: formatTime(cls.startTime),
      startTime: formatTime(cls.startTime),
      endTime: formatTime(cls.endTime),
    }));

    res.json({ schedule: formattedSchedule });
  } catch (error) {
    console.error("Get student schedule error:", error);
    res.status(500).json({ error: "Failed to get schedule" });
  }
});

export default router;

