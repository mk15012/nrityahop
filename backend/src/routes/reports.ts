import { Router, Request, Response } from "express";
import prisma from "../utils/prisma";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);
router.use(authorize("ADMIN"));

// ============================================
// GET REPORT DATA
// ============================================

router.get("/data", async (req: Request, res: Response) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    // Get all required data
    const [
      totalStudents,
      activeStudents,
      totalInstructors,
      totalClasses,
      totalBatches,
      enrollments,
      payments,
      attendance,
      recentEnrollments,
    ] = await Promise.all([
      prisma.student.count(),
      prisma.student.count({
        where: { user: { status: "ACTIVE" } },
      }),
      prisma.instructor.count(),
      prisma.class.count({ where: { isActive: true } }),
      prisma.batch.count({ where: { isActive: true } }),
      prisma.enrollment.findMany({
        where: { createdAt: { gte: startOfYear } },
        include: { batch: { include: { class: true } } },
      }),
      prisma.payment.findMany({
        where: { createdAt: { gte: startOfYear }, status: "COMPLETED" },
      }),
      prisma.attendance.findMany({
        where: { date: { gte: startOfMonth } },
      }),
      prisma.enrollment.findMany({
        where: { createdAt: { gte: startOfMonth } },
        include: {
          student: { include: { user: true } },
          batch: { include: { class: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

    // Calculate monthly revenue
    const monthlyRevenue: number[] = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const monthPayments = payments.filter(
        (p) => new Date(p.paidAt || p.createdAt) >= monthStart && new Date(p.paidAt || p.createdAt) <= monthEnd
      );
      monthlyRevenue.push(monthPayments.reduce((sum, p) => sum + Number(p.amount), 0));
    }

    // Calculate monthly enrollments
    const monthlyEnrollments: number[] = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const monthEnrollments = enrollments.filter(
        (e) => new Date(e.createdAt) >= monthStart && new Date(e.createdAt) <= monthEnd
      );
      monthlyEnrollments.push(monthEnrollments.length);
    }

    // Calculate attendance rate
    const totalAttendance = attendance.length;
    const presentCount = attendance.filter((a) => a.status === "PRESENT").length;
    const avgAttendance = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;

    // Enrollments by class
    const enrollmentsByClass: Record<string, number> = {};
    enrollments.forEach((e) => {
      const className = e.batch?.class?.name || "Unknown";
      enrollmentsByClass[className] = (enrollmentsByClass[className] || 0) + 1;
    });

    // Top classes by enrollment
    const topClasses = Object.entries(enrollmentsByClass)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Revenue by payment type
    const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount), 0);

    res.json({
      summary: {
        totalStudents,
        activeStudents,
        totalInstructors,
        totalClasses,
        totalBatches,
        totalRevenue,
        avgAttendance,
        enrollmentsThisMonth: enrollments.filter(
          (e) => new Date(e.createdAt) >= startOfMonth
        ).length,
      },
      charts: {
        monthlyRevenue,
        monthlyEnrollments,
        topClasses,
      },
      recentEnrollments: recentEnrollments.map((e) => ({
        id: e.id,
        studentName: `${e.student?.user?.firstName || ""} ${e.student?.user?.lastName || ""}`.trim(),
        className: e.batch?.class?.name || "N/A",
        enrolledAt: e.createdAt,
      })),
    });
  } catch (error) {
    console.error("Get report data error:", error);
    res.status(500).json({ error: "Failed to get report data" });
  }
});

// ============================================
// DOWNLOAD REVENUE REPORT (CSV)
// ============================================

router.get("/download/revenue", async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    
    const now = new Date();
    const start = startDate ? new Date(startDate as string) : new Date(now.getFullYear(), 0, 1);
    const end = endDate ? new Date(endDate as string) : now;

    const payments = await prisma.payment.findMany({
      where: {
        createdAt: { gte: start, lte: end },
        status: "COMPLETED",
      },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    // Generate CSV
    const headers = ["Date", "Student Name", "Email", "Amount", "Description", "Status"];
    const rows = payments.map((p) => [
      new Date(p.paidAt || p.createdAt).toLocaleDateString(),
      `${p.user?.firstName || ""} ${p.user?.lastName || ""}`.trim(),
      p.user?.email || "",
      Number(p.amount).toFixed(2),
      p.description || "Payment",
      p.status,
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=revenue-report-${new Date().toISOString().split("T")[0]}.csv`);
    res.send(csv);
  } catch (error) {
    console.error("Download revenue report error:", error);
    res.status(500).json({ error: "Failed to generate report" });
  }
});

// ============================================
// DOWNLOAD ATTENDANCE REPORT (CSV)
// ============================================

router.get("/download/attendance", async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    
    const now = new Date();
    const start = startDate ? new Date(startDate as string) : new Date(now.getFullYear(), now.getMonth(), 1);
    const end = endDate ? new Date(endDate as string) : now;

    const attendance = await prisma.attendance.findMany({
      where: {
        date: { gte: start, lte: end },
      },
      include: {
        student: { include: { user: true } },
        batch: { include: { class: true } },
      },
      orderBy: { date: "desc" },
    });

    // Generate CSV
    const headers = ["Date", "Student Name", "Class", "Status", "Notes"];
    const rows = attendance.map((a) => [
      new Date(a.date).toLocaleDateString(),
      `${a.student?.user?.firstName || ""} ${a.student?.user?.lastName || ""}`.trim(),
      a.batch?.class?.name || "N/A",
      a.status,
      a.notes || "",
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=attendance-report-${new Date().toISOString().split("T")[0]}.csv`);
    res.send(csv);
  } catch (error) {
    console.error("Download attendance report error:", error);
    res.status(500).json({ error: "Failed to generate report" });
  }
});

// ============================================
// DOWNLOAD ENROLLMENT REPORT (CSV)
// ============================================

router.get("/download/enrollment", async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    
    const now = new Date();
    const start = startDate ? new Date(startDate as string) : new Date(now.getFullYear(), 0, 1);
    const end = endDate ? new Date(endDate as string) : now;

    const enrollments = await prisma.enrollment.findMany({
      where: {
        createdAt: { gte: start, lte: end },
      },
      include: {
        student: { include: { user: true } },
        batch: { include: { class: true, instructor: { include: { user: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });

    // Generate CSV
    const headers = ["Enrollment Date", "Student Name", "Email", "Phone", "Class", "Instructor", "Status"];
    const rows = enrollments.map((e) => [
      new Date(e.createdAt).toLocaleDateString(),
      `${e.student?.user?.firstName || ""} ${e.student?.user?.lastName || ""}`.trim(),
      e.student?.user?.email || "",
      e.student?.user?.phone || "",
      e.batch?.class?.name || "N/A",
      `${e.batch?.instructor?.user?.firstName || ""} ${e.batch?.instructor?.user?.lastName || ""}`.trim(),
      e.status,
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=enrollment-report-${new Date().toISOString().split("T")[0]}.csv`);
    res.send(csv);
  } catch (error) {
    console.error("Download enrollment report error:", error);
    res.status(500).json({ error: "Failed to generate report" });
  }
});

// ============================================
// DOWNLOAD CLASS PERFORMANCE REPORT (CSV)
// ============================================

router.get("/download/class-performance", async (req: Request, res: Response) => {
  try {
    const batches = await prisma.batch.findMany({
      where: { isActive: true },
      include: {
        class: true,
        instructor: { include: { user: true } },
        _count: { select: { enrollments: true } },
        enrollments: {
          include: {
            student: {
              include: {
                attendance: {
                  where: {
                    date: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
                  },
                },
              },
            },
          },
        },
      },
    });

    // Calculate performance metrics
    const classData = batches.map((b) => {
      const totalAttendanceRecords = b.enrollments.reduce(
        (sum, e) => sum + (e.student?.attendance?.length || 0),
        0
      );
      const presentRecords = b.enrollments.reduce(
        (sum, e) => sum + (e.student?.attendance?.filter((a) => a.status === "PRESENT")?.length || 0),
        0
      );
      const attendanceRate = totalAttendanceRecords > 0 ? Math.round((presentRecords / totalAttendanceRecords) * 100) : 0;

      return {
        className: b.class?.name || b.name,
        instructor: `${b.instructor?.user?.firstName || ""} ${b.instructor?.user?.lastName || ""}`.trim(),
        students: b._count.enrollments,
        attendanceRate,
        schedule: `${b.startTime} - ${b.endTime}`,
      };
    });

    // Generate CSV
    const headers = ["Class Name", "Instructor", "Students Enrolled", "Attendance Rate (%)", "Schedule"];
    const rows = classData.map((c) => [c.className, c.instructor, c.students, c.attendanceRate, c.schedule]);

    const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=class-performance-report-${new Date().toISOString().split("T")[0]}.csv`);
    res.send(csv);
  } catch (error) {
    console.error("Download class performance report error:", error);
    res.status(500).json({ error: "Failed to generate report" });
  }
});

// ============================================
// DOWNLOAD STUDENTS LIST (CSV)
// ============================================

router.get("/download/students", async (req: Request, res: Response) => {
  try {
    const students = await prisma.student.findMany({
      include: {
        user: true,
        enrollments: {
          include: { batch: { include: { class: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Generate CSV
    const headers = ["Name", "Email", "Phone", "Guardian", "Classes Enrolled", "Status", "Joined"];
    const rows = students.map((s) => [
      `${s.user?.firstName || ""} ${s.user?.lastName || ""}`.trim(),
      s.user?.email || "",
      s.user?.phone || "",
      s.guardianName || "",
      s.enrollments.map((e) => e.batch?.class?.name).filter(Boolean).join("; "),
      s.user?.status || "ACTIVE",
      new Date(s.createdAt).toLocaleDateString(),
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=students-list-${new Date().toISOString().split("T")[0]}.csv`);
    res.send(csv);
  } catch (error) {
    console.error("Download students list error:", error);
    res.status(500).json({ error: "Failed to generate report" });
  }
});

export default router;

