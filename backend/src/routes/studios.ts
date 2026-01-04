import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import prisma from "../utils/prisma";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

// ============================================
// GET ALL STUDIOS
// ============================================

router.get("/", async (req: Request, res: Response) => {
  try {
    const studios = await prisma.studio.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });

    // Format for frontend
    const formattedStudios = studios.map((studio) => ({
      id: studio.id,
      name: studio.name,
      description: studio.description,
      capacity: studio.capacity,
      size: `${studio.sizeSqFt} sq ft`,
      sizeSqFt: studio.sizeSqFt,
      amenities: studio.amenities ? JSON.parse(studio.amenities) : [],
      hourlyRate: Number(studio.hourlyRate),
      status: studio.isAvailable ? "available" : "occupied",
      isAvailable: studio.isAvailable,
    }));

    res.json({ studios: formattedStudios });
  } catch (error) {
    console.error("Get studios error:", error);
    res.status(500).json({ error: "Failed to get studios" });
  }
});

// ============================================
// GET STUDIO BY ID
// ============================================

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    const studio = await prisma.studio.findUnique({
      where: { id },
    });

    if (!studio) {
      return res.status(404).json({ error: "Studio not found" });
    }

    res.json({
      studio: {
        ...studio,
        amenities: studio.amenities ? JSON.parse(studio.amenities) : [],
        hourlyRate: Number(studio.hourlyRate),
      },
    });
  } catch (error) {
    console.error("Get studio error:", error);
    res.status(500).json({ error: "Failed to get studio" });
  }
});

// ============================================
// CREATE STUDIO (Admin only)
// ============================================

router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("capacity").optional().isInt({ min: 1 }),
    body("sizeSqFt").optional().isInt({ min: 1 }),
    body("hourlyRate").optional().isDecimal(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, description, capacity, sizeSqFt, amenities, hourlyRate } = req.body;

      const studio = await prisma.studio.create({
        data: {
          name,
          description: description || null,
          capacity: capacity || 20,
          sizeSqFt: sizeSqFt || 500,
          amenities: amenities ? JSON.stringify(amenities) : null,
          hourlyRate: hourlyRate || 500,
        },
      });

      res.status(201).json({
        message: "Studio created successfully",
        studio: {
          ...studio,
          amenities: studio.amenities ? JSON.parse(studio.amenities) : [],
          hourlyRate: Number(studio.hourlyRate),
        },
      });
    } catch (error) {
      console.error("Create studio error:", error);
      res.status(500).json({ error: "Failed to create studio" });
    }
  }
);

// ============================================
// UPDATE STUDIO (Admin only)
// ============================================

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const { name, description, capacity, sizeSqFt, amenities, hourlyRate, isAvailable } = req.body;

      const studio = await prisma.studio.update({
        where: { id },
        data: {
          name,
          description,
          capacity,
          sizeSqFt,
          amenities: amenities ? JSON.stringify(amenities) : undefined,
          hourlyRate,
          isAvailable,
        },
      });

      res.json({
        message: "Studio updated successfully",
        studio: {
          ...studio,
          amenities: studio.amenities ? JSON.parse(studio.amenities) : [],
          hourlyRate: Number(studio.hourlyRate),
        },
      });
    } catch (error) {
      console.error("Update studio error:", error);
      res.status(500).json({ error: "Failed to update studio" });
    }
  }
);

// ============================================
// DELETE STUDIO (Admin only)
// ============================================

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);

      // Soft delete
      await prisma.studio.update({
        where: { id },
        data: { isActive: false },
      });

      res.json({ message: "Studio deleted successfully" });
    } catch (error) {
      console.error("Delete studio error:", error);
      res.status(500).json({ error: "Failed to delete studio" });
    }
  }
);

// ============================================
// TOGGLE STUDIO AVAILABILITY (Admin only)
// ============================================

router.patch(
  "/:id/availability",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const { isAvailable } = req.body;

      const studio = await prisma.studio.update({
        where: { id },
        data: { isAvailable },
      });

      res.json({
        message: `Studio marked as ${isAvailable ? "available" : "occupied"}`,
        studio,
      });
    } catch (error) {
      console.error("Toggle studio availability error:", error);
      res.status(500).json({ error: "Failed to update studio availability" });
    }
  }
);

export default router;

