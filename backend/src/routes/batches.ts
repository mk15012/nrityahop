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

    if (classId) where.classId = parseInt(classId as string);
    if (instructorId) where.instructorId = parseInt(instructorId as string);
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
    const id = parseInt(req.params.id);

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
// GET BATCH ENROLLMENTS
// ============================================

router.get("/:id/enrollments", authenticate, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    const enrollments = await prisma.enrollment.findMany({
      where: {
        batchId: id,
        status: "ACTIVE",
      },
      include: {
        student: {
          include: {
            user: {
              select: { firstName: true, lastName: true, email: true, phone: true, profileImage: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ enrollments });
  } catch (error) {
    console.error("Get batch enrollments error:", error);
    res.status(500).json({ error: "Failed to get enrollments" });
  }
});

// ============================================
// GET BATCH STUDENTS (for mobile app)
// ============================================

router.get("/:id/students", authenticate, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    const enrollments = await prisma.enrollment.findMany({
      where: {
        batchId: id,
        status: "ACTIVE",
      },
      include: {
        student: {
          include: {
            user: {
              select: { firstName: true, lastName: true, email: true, phone: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Format for mobile app
    const students = enrollments.map((e) => ({
      id: e.student.id,
      user: e.student.user,
    }));

    res.json({ students });
  } catch (error) {
    console.error("Get batch students error:", error);
    res.status(500).json({ error: "Failed to get students" });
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
          classId: parseInt(classId),
          instructorId: parseInt(instructorId),
          days: JSON.stringify(days),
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

      const id = parseInt(req.params.id);
      const studentId = parseInt(req.body.studentId);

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
          studentId: studentId,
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
// UPDATE BATCH (Admin only)
// ============================================

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const { name, classId, instructorId, days, startTime, endTime, maxStudents, monthlyFee, isActive } = req.body;

      const updateData: any = {};
      if (name !== undefined) updateData.name = name;
      if (classId !== undefined) updateData.classId = parseInt(classId);
      if (instructorId !== undefined) updateData.instructorId = parseInt(instructorId);
      if (days !== undefined) updateData.days = JSON.stringify(days);
      if (startTime !== undefined) updateData.startTime = startTime;
      if (endTime !== undefined) updateData.endTime = endTime;
      if (maxStudents !== undefined) updateData.maxStudents = maxStudents;
      if (monthlyFee !== undefined) updateData.monthlyFee = monthlyFee;
      if (isActive !== undefined) updateData.isActive = isActive;

      const batch = await prisma.batch.update({
        where: { id },
        data: updateData,
        include: {
          class: { include: { danceStyle: true } },
          instructor: {
            include: {
              user: { select: { firstName: true, lastName: true } },
            },
          },
        },
      });

      res.json({ message: "Batch updated successfully", batch });
    } catch (error) {
      console.error("Update batch error:", error);
      res.status(500).json({ error: "Failed to update batch" });
    }
  }
);

// ============================================
// DELETE BATCH (Admin only)
// ============================================

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);

      // Check if batch has enrollments
      const batch = await prisma.batch.findUnique({
        where: { id },
        include: { _count: { select: { enrollments: true } } },
      });

      if (!batch) {
        return res.status(404).json({ error: "Batch not found" });
      }

      if (batch._count.enrollments > 0) {
        // Soft delete - just mark as inactive
        await prisma.batch.update({
          where: { id },
          data: { isActive: false },
        });
        return res.json({ message: "Batch deactivated (has enrollments)" });
      }

      // Hard delete if no enrollments
      await prisma.batch.delete({ where: { id } });
      res.json({ message: "Batch deleted successfully" });
    } catch (error) {
      console.error("Delete batch error:", error);
      res.status(500).json({ error: "Failed to delete batch" });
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
      const daysArray = typeof batch.days === "string" ? JSON.parse(batch.days) : batch.days || [];
      daysArray.forEach((day: string) => {
        if (schedule[day]) {
          schedule[day].push(batch);
        }
      });
    });

    res.json({ schedule });
  } catch (error) {
    console.error("Get schedule error:", error);
    res.status(500).json({ error: "Failed to get schedule" });
  }
});

export default router;

