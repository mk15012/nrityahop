import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import prisma from "../utils/prisma";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

// All routes require authentication
router.use(authenticate);

// ============================================
// GET ALL USERS (Admin only)
// ============================================

router.get("/", authorize("ADMIN"), async (req: Request, res: Response) => {
  try {
    const { role, status, search, page = 1, limit = 20 } = req.query;

    const where: any = {};

    if (role) where.role = role;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { firstName: { contains: search as string, mode: "insensitive" } },
        { lastName: { contains: search as string, mode: "insensitive" } },
        { email: { contains: search as string, mode: "insensitive" } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          role: true,
          status: true,
          profileImage: true,
          createdAt: true,
          lastLoginAt: true,
        },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      users,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ error: "Failed to get users" });
  }
});

// ============================================
// GET USER BY ID
// ============================================

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    // Only admin can view other users
    if (req.user!.role !== "ADMIN" && req.user!.id !== id) {
      return res.status(403).json({ error: "Access denied" });
    }

    const user = await prisma.user.findUnique({
      where: { id },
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
        role: true,
        status: true,
        profileImage: true,
        createdAt: true,
        lastLoginAt: true,
        student: true,
        instructor: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ user });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ error: "Failed to get user" });
  }
});

// ============================================
// UPDATE USER
// ============================================

router.put(
  "/:id",
  [
    body("firstName").optional().trim().notEmpty(),
    body("lastName").optional().trim().notEmpty(),
    body("phone").optional().trim(),
    body("dateOfBirth").optional().isISO8601(),
    body("gender").optional().trim(),
    body("address").optional().trim(),
    body("city").optional().trim(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const id = parseInt(req.params.id);

      // Only admin can update other users
      if (req.user!.role !== "ADMIN" && req.user!.id !== id) {
        return res.status(403).json({ error: "Access denied" });
      }

      const { firstName, lastName, phone, dateOfBirth, gender, address, city, status, role } = req.body;

      // Only admin can change role and status
      const updateData: any = {
        firstName,
        lastName,
        phone,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
        gender,
        address,
        city,
      };

      if (req.user!.role === "ADMIN") {
        if (status) updateData.status = status;
        if (role) updateData.role = role;
      }

      const user = await prisma.user.update({
        where: { id },
        data: updateData,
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
          role: true,
          status: true,
          profileImage: true,
        },
      });

      res.json({ message: "User updated successfully", user });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  }
);

// ============================================
// DELETE USER (Admin only)
// ============================================

router.delete("/:id", authorize("ADMIN"), async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    await prisma.user.delete({
      where: { id },
    });

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ error: "Failed to delete user" });
  }
});

export default router;

