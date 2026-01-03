import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import prisma from "../utils/prisma";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

// ============================================
// GET ALL BATCHES
// ============================================

router.get("/", async (req: Request, res: Response) => {
  try {
    const { classId, instructorId, day } = req.query;

    const where: any = { isActive: true };

    if (classId) where.classId = classId;
    if (instructorId) where.instructorId = instructorId;
    if (day) where.days = { has: day };

    const batches = await prisma.batch.findMany({
      where,
      include: {
        class: {
          include: { danceStyle: true },
        },
        instructor: {
          include: {
            user: {
              select: { firstName: true, lastName: true, profileImage: true },
            },
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
      orderBy: { startTime: "asc" },
    });

    res.json({ batches });
  } catch (error) {
    console.error("Get batches error:", error);
    res.status(500).json({ error: "Failed to get batches" });
  }
});

// ============================================
// GET BATCH BY ID
// ============================================

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const batch = await prisma.batch.findUnique({
      where: { id },
      include: {
        class: {
          include: { danceStyle: true },
        },
        instructor: {
          include: {
            user: {
              select: { firstName: true, lastName: true, profileImage: true, phone: true },
            },
          },
        },
        enrollments: {
          where: { status: "ACTIVE" },
          include: {
            student: {
              include: {
                user: {
                  select: { firstName: true, lastName: true, profileImage: true },
                },
              },
            },
          },
        },
      },
    });

    if (!batch) {
      return res.status(404).json({ error: "Batch not found" });
    }

    res.json({ batch });
  } catch (error) {
    console.error("Get batch error:", error);
    res.status(500).json({ error: "Failed to get batch" });
  }
});

// ============================================
// CREATE BATCH (Admin only)
// ============================================

router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  [
    body("name").trim().notEmpty(),
    body("classId").notEmpty(),
    body("instructorId").notEmpty(),
    body("days").isArray({ min: 1 }),
    body("startTime").notEmpty(),
    body("endTime").notEmpty(),
    body("monthlyFee").isDecimal(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, classId, instructorId, days, startTime, endTime, maxStudents, monthlyFee, startDate } = req.body;

      const batch = await prisma.batch.create({
        data: {
          name,
          classId,
          instructorId,
          days,
          startTime,
          endTime,
          maxStudents: maxStudents || 15,
          monthlyFee,
          startDate: startDate ? new Date(startDate) : new Date(),
        },
        include: {
          class: true,
          instructor: {
            include: {
              user: {
                select: { firstName: true, lastName: true },
              },
            },
          },
        },
      });

      res.status(201).json({ message: "Batch created successfully", batch });
    } catch (error) {
      console.error("Create batch error:", error);
      res.status(500).json({ error: "Failed to create batch" });
    }
  }
);

// ============================================
// ENROLL STUDENT IN BATCH
// ============================================

router.post(
  "/:id/enroll",
  authenticate,
  authorize("ADMIN", "STAFF"),
  [body("studentId").notEmpty()],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const { studentId } = req.body;

      // Check if already enrolled
      const existing = await prisma.enrollment.findUnique({
        where: {
          studentId_batchId: {
            studentId,
            batchId: id,
          },
        },
      });

      if (existing) {
        return res.status(400).json({ error: "Student already enrolled in this batch" });
      }

      // Check batch capacity
      const batch = await prisma.batch.findUnique({
        where: { id },
        include: {
          _count: {
            select: { enrollments: true },
          },
        },
      });

      if (!batch) {
        return res.status(404).json({ error: "Batch not found" });
      }

      if (batch._count.enrollments >= batch.maxStudents) {
        return res.status(400).json({ error: "Batch is full" });
      }

      const enrollment = await prisma.enrollment.create({
        data: {
          studentId,
          batchId: id,
        },
        include: {
          student: {
            include: {
              user: {
                select: { firstName: true, lastName: true },
              },
            },
          },
          batch: true,
        },
      });

      res.status(201).json({ message: "Student enrolled successfully", enrollment });
    } catch (error) {
      console.error("Enroll student error:", error);
      res.status(500).json({ error: "Failed to enroll student" });
    }
  }
);

// ============================================
// GET BATCH SCHEDULE (Weekly)
// ============================================

router.get("/schedule/weekly", async (req: Request, res: Response) => {
  try {
    const batches = await prisma.batch.findMany({
      where: { isActive: true },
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
      orderBy: { startTime: "asc" },
    });

    // Group by day
    const schedule: Record<string, typeof batches> = {
      MONDAY: [],
      TUESDAY: [],
      WEDNESDAY: [],
      THURSDAY: [],
      FRIDAY: [],
      SATURDAY: [],
      SUNDAY: [],
    };

    batches.forEach((batch) => {
      batch.days.forEach((day) => {
        schedule[day].push(batch);
      });
    });

    res.json({ schedule });
  } catch (error) {
    console.error("Get schedule error:", error);
    res.status(500).json({ error: "Failed to get schedule" });
  }
});

export default router;

