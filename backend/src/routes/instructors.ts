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
    const id = parseInt(req.params.id);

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
// CREATE INSTRUCTOR (Admin only)
// ============================================

router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const { email, password, firstName, lastName, phone, bio, experience, qualifications, specializations } = req.body;

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: "Email already in use" });
      }

      const bcrypt = require("bcryptjs");
      const hashedPassword = await bcrypt.hash(password || "instructor123", 12);

      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          firstName,
          lastName,
          phone,
          role: "INSTRUCTOR",
          status: "ACTIVE",
          instructor: {
            create: {
              bio: bio || "",
              experience: experience || 0,
              qualifications: qualifications || "",
              specializations: specializations ? JSON.stringify(specializations) : "[]",
            },
          },
        },
        include: {
          instructor: true,
        },
      });

      res.status(201).json({ message: "Instructor created successfully", instructor: user.instructor });
    } catch (error) {
      console.error("Create instructor error:", error);
      res.status(500).json({ error: "Failed to create instructor" });
    }
  }
);

// ============================================
// UPDATE INSTRUCTOR (Admin only)
// ============================================

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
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

// ============================================
// DELETE INSTRUCTOR (Admin only)
// ============================================

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);

      // Check if instructor has active batches
      const instructor = await prisma.instructor.findUnique({
        where: { id },
        include: {
          batches: { where: { isActive: true } },
          user: true,
        },
      });

      if (!instructor) {
        return res.status(404).json({ error: "Instructor not found" });
      }

      if (instructor.batches.length > 0) {
        // Soft delete - deactivate user
        await prisma.user.update({
          where: { id: instructor.userId },
          data: { status: "INACTIVE" },
        });
        return res.json({ message: "Instructor deactivated (has active classes)" });
      }

      // Hard delete if no active batches
      await prisma.instructor.delete({ where: { id } });
      await prisma.user.delete({ where: { id: instructor.userId } });
      
      res.json({ message: "Instructor deleted successfully" });
    } catch (error) {
      console.error("Delete instructor error:", error);
      res.status(500).json({ error: "Failed to delete instructor" });
    }
  }
);

export default router;

