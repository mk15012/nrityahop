import { Router, Request, Response } from "express";
import prisma from "../utils/prisma";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

// ============================================
// GET ALL INSTRUCTORS (Public)
// ============================================

router.get("/", async (req: Request, res: Response) => {
  try {
    const instructors = await prisma.instructor.findMany({
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            profileImage: true,
            status: true,
          },
        },
        batches: {
          where: { isActive: true },
          include: {
            class: {
              include: { danceStyle: true },
            },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    res.json({ instructors });
  } catch (error) {
    console.error("Get instructors error:", error);
    res.status(500).json({ error: "Failed to get instructors" });
  }
});

// ============================================
// GET INSTRUCTOR BY ID
// ============================================

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const instructor = await prisma.instructor.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            profileImage: true,
          },
        },
        batches: {
          where: { isActive: true },
          include: {
            class: {
              include: { danceStyle: true },
            },
            _count: {
              select: { enrollments: true },
            },
          },
        },
      },
    });

    if (!instructor) {
      return res.status(404).json({ error: "Instructor not found" });
    }

    res.json({ instructor });
  } catch (error) {
    console.error("Get instructor error:", error);
    res.status(500).json({ error: "Failed to get instructor" });
  }
});

// ============================================
// UPDATE INSTRUCTOR (Admin only)
// ============================================

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { bio, experience, qualifications, specializations, salary } = req.body;

      const instructor = await prisma.instructor.update({
        where: { id },
        data: {
          bio,
          experience,
          qualifications,
          specializations,
          salary,
        },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      res.json({ message: "Instructor updated successfully", instructor });
    } catch (error) {
      console.error("Update instructor error:", error);
      res.status(500).json({ error: "Failed to update instructor" });
    }
  }
);

export default router;

