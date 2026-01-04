import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import prisma from "../utils/prisma";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

// ============================================
// GET ALL DANCE STYLES (Public)
// ============================================

router.get("/styles", async (req: Request, res: Response) => {
  try {
    const styles = await prisma.danceStyle.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: { classes: true },
        },
      },
      orderBy: { name: "asc" },
    });

    res.json({ styles });
  } catch (error) {
    console.error("Get styles error:", error);
    res.status(500).json({ error: "Failed to get dance styles" });
  }
});

// ============================================
// GET ALL CLASSES (Public)
// ============================================

router.get("/", async (req: Request, res: Response) => {
  try {
    const { styleId, level, ageGroup } = req.query;

    const where: any = { isActive: true };

    if (styleId) where.danceStyleId = parseInt(styleId as string);
    if (level) where.level = level;
    if (ageGroup) where.ageGroup = ageGroup;

    const classes = await prisma.class.findMany({
      where,
      include: {
        danceStyle: true,
        batches: {
          where: { isActive: true },
          include: {
            instructor: {
              include: {
                user: {
                  select: { firstName: true, lastName: true },
                },
              },
            },
            _count: {
              select: { enrollments: true },
            },
          },
        },
      },
      orderBy: { name: "asc" },
    });

    res.json({ classes });
  } catch (error) {
    console.error("Get classes error:", error);
    res.status(500).json({ error: "Failed to get classes" });
  }
});

// ============================================
// GET CLASS BY ID
// ============================================

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    const classData = await prisma.class.findUnique({
      where: { id },
      include: {
        danceStyle: true,
        batches: {
          where: { isActive: true },
          include: {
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
        },
      },
    });

    if (!classData) {
      return res.status(404).json({ error: "Class not found" });
    }

    res.json({ class: classData });
  } catch (error) {
    console.error("Get class error:", error);
    res.status(500).json({ error: "Failed to get class" });
  }
});

// ============================================
// CREATE CLASS (Admin only)
// ============================================

router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  [
    body("name").trim().notEmpty(),
    body("danceStyleId").notEmpty(),
    body("level").notEmpty(),
    body("ageGroup").notEmpty(),
    body("duration").isInt({ min: 15 }),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, danceStyleId, description, level, ageGroup, duration } = req.body;

      const classData = await prisma.class.create({
        data: {
          name,
          danceStyleId: parseInt(danceStyleId),
          description,
          level,
          ageGroup,
          duration,
        },
        include: {
          danceStyle: true,
        },
      });

      res.status(201).json({ message: "Class created successfully", class: classData });
    } catch (error) {
      console.error("Create class error:", error);
      res.status(500).json({ error: "Failed to create class" });
    }
  }
);

// ============================================
// UPDATE CLASS (Admin only)
// ============================================

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const { name, description, level, ageGroup, duration, isActive } = req.body;

      const classData = await prisma.class.update({
        where: { id },
        data: {
          name,
          description,
          level,
          ageGroup,
          duration,
          isActive,
        },
        include: {
          danceStyle: true,
        },
      });

      res.json({ message: "Class updated successfully", class: classData });
    } catch (error) {
      console.error("Update class error:", error);
      res.status(500).json({ error: "Failed to update class" });
    }
  }
);

export default router;

