import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import prisma from "../utils/prisma";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.use(authenticate);

// ============================================
// MARK ATTENDANCE
// ============================================

router.post(
  "/mark",
  authorize("ADMIN", "INSTRUCTOR", "STAFF"),
  [
    body("batchId").notEmpty(),
    body("date").isISO8601(),
    body("attendance").isArray({ min: 1 }),
    body("attendance.*.studentId").notEmpty(),
    body("attendance.*.status").isIn(["PRESENT", "ABSENT", "LATE", "EXCUSED"]),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { batchId, date, attendance } = req.body;
      const attendanceDate = new Date(date);

      // Upsert attendance records
      const batchIdInt = parseInt(batchId);
      const results = await Promise.all(
        attendance.map(async (record: { studentId: number; status: string; notes?: string }) => {
          const studentIdInt = typeof record.studentId === 'string' ? parseInt(record.studentId) : record.studentId;
          return prisma.attendance.upsert({
            where: {
              studentId_batchId_date: {
                studentId: studentIdInt,
                batchId: batchIdInt,
                date: attendanceDate,
              },
            },
            update: {
              status: record.status as any,
              notes: record.notes,
              markedById: req.user!.id,
              markedAt: new Date(),
            },
            create: {
              studentId: studentIdInt,
              batchId: batchIdInt,
              date: attendanceDate,
              status: record.status as any,
              notes: record.notes,
              markedById: req.user!.id,
            },
          });
        })
      );

      res.json({ message: "Attendance marked successfully", count: results.length });
    } catch (error) {
      console.error("Mark attendance error:", error);
      res.status(500).json({ error: "Failed to mark attendance" });
    }
  }
);

// ============================================
// BULK SAVE ATTENDANCE (Simplified endpoint)
// ============================================

router.post(
  "/bulk",
  authorize("ADMIN", "INSTRUCTOR", "STAFF"),
  async (req: Request, res: Response) => {
    try {
      const { attendance } = req.body;
      
      if (!attendance || !Array.isArray(attendance) || attendance.length === 0) {
        return res.status(400).json({ error: "Attendance array is required" });
      }

      const results = await Promise.all(
        attendance.map(async (record: { studentId: number; batchId: number; date: string; status: string }) => {
          const studentIdInt = typeof record.studentId === 'string' ? parseInt(record.studentId as any) : record.studentId;
          const batchIdInt = typeof record.batchId === 'string' ? parseInt(record.batchId as any) : record.batchId;
          const attendanceDate = new Date(record.date);
          
          return prisma.attendance.upsert({
            where: {
              studentId_batchId_date: {
                studentId: studentIdInt,
                batchId: batchIdInt,
                date: attendanceDate,
              },
            },
            update: {
              status: record.status as any,
              markedById: req.user!.id,
              markedAt: new Date(),
            },
            create: {
              studentId: studentIdInt,
              batchId: batchIdInt,
              date: attendanceDate,
              status: record.status as any,
              markedById: req.user!.id,
            },
          });
        })
      );

      res.json({ message: "Attendance saved successfully", count: results.length });
    } catch (error) {
      console.error("Bulk attendance error:", error);
      res.status(500).json({ error: "Failed to save attendance" });
    }
  }
);

// ============================================
// GET ATTENDANCE BY BATCH AND DATE
// ============================================

router.get("/batch/:batchId", async (req: Request, res: Response) => {
  try {
    const batchId = parseInt(req.params.batchId);
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ error: "Date is required" });
    }

    const attendanceDate = new Date(date as string);

    // Get all enrolled students
    const enrollments = await prisma.enrollment.findMany({
      where: {
        batchId,
        status: "ACTIVE",
      },
      include: {
        student: {
          include: {
            user: {
              select: { firstName: true, lastName: true, profileImage: true },
            },
          },
        },
      },
    });

    // Get existing attendance records
    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        batchId,
        date: attendanceDate,
      },
    });

    // Map students with their attendance
    const students = enrollments.map((enrollment) => {
      const record = attendanceRecords.find((a) => a.studentId === enrollment.studentId);
      return {
        studentId: enrollment.studentId,
        firstName: enrollment.student.user.firstName,
        lastName: enrollment.student.user.lastName,
        profileImage: enrollment.student.user.profileImage,
        status: record?.status || null,
        notes: record?.notes || null,
      };
    });

    res.json({ students, date: attendanceDate });
  } catch (error) {
    console.error("Get attendance error:", error);
    res.status(500).json({ error: "Failed to get attendance" });
  }
});

// ============================================
// GET ATTENDANCE REPORT
// ============================================

router.get("/report", authorize("ADMIN", "INSTRUCTOR"), async (req: Request, res: Response) => {
  try {
    const { batchId, startDate, endDate } = req.query;

    if (!batchId || !startDate || !endDate) {
      return res.status(400).json({ error: "batchId, startDate, and endDate are required" });
    }

    const batchIdInt = parseInt(batchId as string);
    const attendance = await prisma.attendance.findMany({
      where: {
        batchId: batchIdInt,
        date: {
          gte: new Date(startDate as string),
          lte: new Date(endDate as string),
        },
      },
      include: {
        student: {
          include: {
            user: {
              select: { firstName: true, lastName: true },
            },
          },
        },
      },
      orderBy: { date: "asc" },
    });

    // Group by student
    const studentAttendance: Record<string, any> = {};

    attendance.forEach((record) => {
      if (!studentAttendance[record.studentId]) {
        studentAttendance[record.studentId] = {
          studentId: record.studentId,
          name: `${record.student.user.firstName} ${record.student.user.lastName}`,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
          total: 0,
        };
      }

      studentAttendance[record.studentId][record.status.toLowerCase()]++;
      studentAttendance[record.studentId].total++;
    });

    const report = Object.values(studentAttendance).map((student: any) => ({
      ...student,
      attendanceRate: student.total > 0
        ? Math.round(((student.present + student.late) / student.total) * 100)
        : 0,
    }));

    res.json({ report });
  } catch (error) {
    console.error("Get attendance report error:", error);
    res.status(500).json({ error: "Failed to get attendance report" });
  }
});

// ============================================
// GET MY ATTENDANCE (Student)
// ============================================

router.get("/my", async (req: Request, res: Response) => {
  try {
    const student = await prisma.student.findUnique({
      where: { userId: req.user!.id },
    });

    if (!student) {
      return res.status(404).json({ error: "Student profile not found" });
    }

    const { month, year } = req.query;

    const startDate = new Date(
      Number(year) || new Date().getFullYear(),
      Number(month) - 1 || new Date().getMonth(),
      1
    );
    const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);

    const attendance = await prisma.attendance.findMany({
      where: {
        studentId: student.id,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        batch: {
          include: {
            class: true,
          },
        },
      },
      orderBy: { date: "desc" },
    });

    res.json({ attendance });
  } catch (error) {
    console.error("Get my attendance error:", error);
    res.status(500).json({ error: "Failed to get attendance" });
  }
});

export default router;

