import { Router, Request, Response } from "express";
import prisma from "../utils/prisma";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);

// ============================================
// ADMIN DASHBOARD STATS
// ============================================

router.get("/admin", authorize("ADMIN"), async (req: Request, res: Response) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);

    const [
      totalStudents,
      activeStudents,
      newStudentsThisMonth,
      totalInstructors,
      activeBatches,
      totalClasses,
      revenueThisMonth,
      revenueLastMonth,
      pendingInquiries,
      upcomingBookings,
      todayAttendance,
    ] = await Promise.all([
      // Total students
      prisma.student.count(),
      
      // Active students (with active enrollment)
      prisma.student.count({
        where: {
          enrollments: {
            some: { status: "ACTIVE" },
          },
        },
      }),
      
      // New students this month
      prisma.student.count({
        where: {
          createdAt: { gte: startOfMonth },
        },
      }),
      
      // Total instructors
      prisma.instructor.count(),
      
      // Active batches
      prisma.batch.count({
        where: { isActive: true },
      }),
      
      // Total classes
      prisma.class.count({
        where: { isActive: true },
      }),
      
      // Revenue this month
      prisma.payment.aggregate({
        where: {
          status: "COMPLETED",
          paidAt: { gte: startOfMonth },
        },
        _sum: { amount: true },
      }),
      
      // Revenue last month
      prisma.payment.aggregate({
        where: {
          status: "COMPLETED",
          paidAt: {
            gte: startOfLastMonth,
            lte: endOfLastMonth,
          },
        },
        _sum: { amount: true },
      }),
      
      // Pending inquiries
      prisma.inquiry.count({
        where: { status: "NEW" },
      }),
      
      // Upcoming bookings
      prisma.booking.count({
        where: {
          status: { in: ["PENDING", "CONFIRMED"] },
          eventDate: { gte: today },
        },
      }),
      
      // Today's attendance
      prisma.attendance.count({
        where: {
          date: {
            gte: new Date(today.setHours(0, 0, 0, 0)),
            lte: new Date(today.setHours(23, 59, 59, 999)),
          },
          status: "PRESENT",
        },
      }),
    ]);

    // Get today's classes (batches scheduled for today)
    const dayOfWeek = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][new Date().getDay()];
    
    const todayBatches = await prisma.batch.findMany({
      where: {
        isActive: true,
        days: { contains: dayOfWeek },
      },
      include: {
        class: {
          include: { danceStyle: true },
        },
        instructor: {
          include: {
            user: { select: { firstName: true, lastName: true } },
          },
        },
        _count: {
          select: { enrollments: { where: { status: "ACTIVE" } } },
        },
      },
      orderBy: { startTime: "asc" },
    });

    const todayClasses = todayBatches.map((batch) => {
      const [hours] = batch.startTime.split(":");
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? "PM" : "AM";
      const hour12 = hour % 12 || 12;
      const timeStr = `${hour12}:${batch.startTime.split(":")[1]} ${ampm}`;
      
      return {
        time: timeStr,
        name: batch.class.danceStyle.name,
        instructor: batch.instructor.user.firstName,
        students: batch._count.enrollments,
        status: "upcoming",
      };
    });

    // Get recent enrollments
    const recentEnrollmentRecords = await prisma.enrollment.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        student: {
          include: {
            user: { select: { firstName: true, lastName: true } },
          },
        },
        batch: {
          include: {
            class: { include: { danceStyle: true } },
          },
        },
      },
    });

    const recentEnrollments = recentEnrollmentRecords.map((e) => {
      const daysDiff = Math.floor((Date.now() - new Date(e.createdAt).getTime()) / (1000 * 60 * 60 * 24));
      let dateStr = "Today";
      if (daysDiff === 1) dateStr = "Yesterday";
      else if (daysDiff > 1) dateStr = `${daysDiff} days ago`;

      return {
        name: `${e.student.user.firstName} ${e.student.user.lastName}`,
        class: e.batch.class.danceStyle.name,
        date: dateStr,
        avatar: e.student.user.firstName[0],
      };
    });

    // Get pending payments (subscriptions ending soon or overdue)
    const pendingPaymentRecords = await prisma.payment.findMany({
      where: { status: "PENDING" },
      take: 5,
      include: {
        user: { select: { firstName: true, lastName: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const pendingPayments = pendingPaymentRecords.map((p) => ({
      name: `${p.user.firstName} ${p.user.lastName}`,
      amount: p.amount,
      dueDate: p.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      overdue: false,
    }));

    res.json({
      students: {
        total: totalStudents,
        active: activeStudents,
        newThisMonth: newStudentsThisMonth,
      },
      instructors: totalInstructors,
      classes: {
        total: totalClasses,
        activeBatches,
      },
      revenue: {
        thisMonth: revenueThisMonth._sum.amount || 0,
        lastMonth: revenueLastMonth._sum.amount || 0,
        growth: revenueLastMonth._sum.amount
          ? Math.round(
              ((Number(revenueThisMonth._sum.amount || 0) - Number(revenueLastMonth._sum.amount)) /
                Number(revenueLastMonth._sum.amount)) *
                100
            )
          : 0,
      },
      inquiries: {
        pending: pendingInquiries,
      },
      bookings: {
        upcoming: upcomingBookings,
      },
      attendance: {
        today: todayAttendance,
      },
      todayClasses,
      recentEnrollments,
      pendingPayments,
    });
  } catch (error) {
    console.error("Get admin dashboard error:", error);
    res.status(500).json({ error: "Failed to get dashboard stats" });
  }
});

// ============================================
// INSTRUCTOR DASHBOARD
// ============================================

router.get("/instructor", authorize("INSTRUCTOR"), async (req: Request, res: Response) => {
  try {
    const instructor = await prisma.instructor.findUnique({
      where: { userId: req.user!.id },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!instructor) {
      return res.status(404).json({ error: "Instructor profile not found" });
    }

    const today = new Date();
    const dayOfWeek = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][today.getDay()];

    const [batches, todayClasses, totalStudents] = await Promise.all([
      // My batches
      prisma.batch.findMany({
        where: {
          instructorId: instructor.id,
          isActive: true,
        },
        include: {
          class: true,
          _count: {
            select: { enrollments: true },
          },
        },
      }),
      
      // Today's classes
      prisma.batch.findMany({
        where: {
          instructorId: instructor.id,
          isActive: true,
          days: { contains: dayOfWeek },
        },
        include: {
          class: true,
          _count: {
            select: { enrollments: true },
          },
        },
        orderBy: { startTime: "asc" },
      }),
      
      // Total students across all batches
      prisma.enrollment.count({
        where: {
          batch: { instructorId: instructor.id },
          status: "ACTIVE",
        },
      }),
    ]);

    res.json({
      instructor,
      batches,
      todayClasses,
      totalStudents,
      totalBatches: batches.length,
    });
  } catch (error) {
    console.error("Get instructor dashboard error:", error);
    res.status(500).json({ error: "Failed to get dashboard" });
  }
});

// ============================================
// STUDENT DASHBOARD
// ============================================

router.get("/student", async (req: Request, res: Response) => {
  try {
    const student = await prisma.student.findUnique({
      where: { userId: req.user!.id },
      include: {
        enrollments: {
          where: { status: "ACTIVE" },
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
          where: { status: "ACTIVE" },
          orderBy: { endDate: "desc" },
          take: 1,
        },
      },
    });

    if (!student) {
      return res.status(404).json({ error: "Student profile not found" });
    }

    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Get attendance this month
    const attendanceThisMonth = await prisma.attendance.groupBy({
      by: ["status"],
      where: {
        studentId: student.id,
        date: { gte: startOfMonth },
      },
      _count: true,
    });

    const attendanceSummary = {
      present: 0,
      absent: 0,
      total: 0,
    };

    attendanceThisMonth.forEach((a) => {
      if (a.status === "PRESENT" || a.status === "LATE") {
        attendanceSummary.present += a._count;
      } else if (a.status === "ABSENT") {
        attendanceSummary.absent += a._count;
      }
      attendanceSummary.total += a._count;
    });

    // Get upcoming payments
    const activeSubscription = student.subscriptions[0];
    const daysUntilExpiry = activeSubscription
      ? Math.ceil((new Date(activeSubscription.endDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
      : 0;

    res.json({
      enrollments: student.enrollments,
      subscription: {
        active: activeSubscription,
        daysUntilExpiry,
        isExpiringSoon: daysUntilExpiry <= 7 && daysUntilExpiry > 0,
      },
      attendance: {
        ...attendanceSummary,
        rate: attendanceSummary.total > 0
          ? Math.round((attendanceSummary.present / attendanceSummary.total) * 100)
          : 0,
      },
    });
  } catch (error) {
    console.error("Get student dashboard error:", error);
    res.status(500).json({ error: "Failed to get dashboard" });
  }
});

export default router;


