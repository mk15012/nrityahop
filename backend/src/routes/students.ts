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
        some: { batchId: batchId as string },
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
    const { id } = req.params;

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

      const { id } = req.params;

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
    const { id } = req.params;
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

export default router;

