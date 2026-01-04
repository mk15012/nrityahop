import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import prisma from "../utils/prisma";
import { authenticate, authorize, optionalAuth } from "../middleware/auth";

const router = Router();

// ============================================
// CREATE BOOKING (Public - for website visitors)
// ============================================

router.post(
  "/",
  optionalAuth,
  [
    body("type").isIn([
      "STUDIO_RENTAL",
      "WEDDING_CHOREOGRAPHY",
      "SANGEET",
      "CORPORATE_EVENT",
      "PRIVATE_CLASS",
      "WORKSHOP",
    ]),
    body("customerName").trim().notEmpty(),
    body("customerEmail").isEmail(),
    body("customerPhone").trim().notEmpty(),
    body("eventDate").isISO8601(),
    body("startTime").notEmpty(),
    body("duration").isInt({ min: 1 }),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        type,
        customerName,
        customerEmail,
        customerPhone,
        eventDate,
        startTime,
        endTime,
        duration,
        eventType,
        numberOfPeople,
        songDetails,
        notes,
      } = req.body;

      // Calculate estimated amount based on type and duration
      const rates: Record<string, number> = {
        STUDIO_RENTAL: 500, // per hour
        WEDDING_CHOREOGRAPHY: 2000,
        SANGEET: 2000,
        CORPORATE_EVENT: 3000,
        PRIVATE_CLASS: 1000,
        WORKSHOP: 1500,
      };

      const amount = rates[type] * duration;

      const booking = await prisma.booking.create({
        data: {
          type,
          customerName,
          customerEmail,
          customerPhone,
          eventDate: new Date(eventDate),
          startTime,
          endTime: endTime || "",
          duration,
          eventType,
          numberOfPeople,
          songDetails,
          notes,
          amount,
        },
      });

      res.status(201).json({
        message: "Booking request submitted successfully",
        booking,
      });
    } catch (error) {
      console.error("Create booking error:", error);
      res.status(500).json({ error: "Failed to create booking" });
    }
  }
);

// ============================================
// GET ALL BOOKINGS (Admin)
// ============================================

router.get("/", authenticate, authorize("ADMIN", "STAFF"), async (req: Request, res: Response) => {
  try {
    const { type, status, startDate, endDate, page = 1, limit = 20 } = req.query;

    const where: any = {};

    if (type) where.type = type;
    if (status) where.status = status;
    if (startDate || endDate) {
      where.eventDate = {};
      if (startDate) where.eventDate.gte = new Date(startDate as string);
      if (endDate) where.eventDate.lte = new Date(endDate as string);
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { eventDate: "asc" },
      }),
      prisma.booking.count({ where }),
    ]);

    res.json({
      bookings,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Get bookings error:", error);
    res.status(500).json({ error: "Failed to get bookings" });
  }
});

// ============================================
// UPDATE BOOKING STATUS
// ============================================

router.patch(
  "/:id/status",
  authenticate,
  authorize("ADMIN", "STAFF"),
  [body("status").isIn(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"])],
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const { status, advancePaid, notes } = req.body;

      const booking = await prisma.booking.update({
        where: { id },
        data: {
          status,
          advancePaid: advancePaid ? parseFloat(advancePaid) : undefined,
          notes,
        },
      });

      res.json({ message: "Booking updated successfully", booking });
    } catch (error) {
      console.error("Update booking error:", error);
      res.status(500).json({ error: "Failed to update booking" });
    }
  }
);

// ============================================
// CHECK AVAILABILITY (for a specific date)
// ============================================

router.get("/availability", async (req: Request, res: Response) => {
  try {
    const { date, type } = req.query;

    // If no date provided, return all booked dates for the next 3 months
    if (!date) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const threeMonthsLater = new Date(today.getFullYear(), today.getMonth() + 3, today.getDate());

      const bookings = await prisma.booking.findMany({
        where: {
          eventDate: {
            gte: today,
            lte: threeMonthsLater,
          },
          status: {
            in: ["PENDING", "CONFIRMED"],
          },
          ...(type && { type: type as any }),
        },
        select: {
          eventDate: true,
          startTime: true,
        },
      });

      // Group bookings by date
      const bookedDatesMap: Record<string, string[]> = {};
      bookings.forEach((b) => {
        const dateStr = new Date(b.eventDate).toISOString().split("T")[0];
        if (!bookedDatesMap[dateStr]) {
          bookedDatesMap[dateStr] = [];
        }
        if (b.startTime) {
          bookedDatesMap[dateStr].push(b.startTime);
        }
      });

      const bookedDates = Object.entries(bookedDatesMap).map(([date, slots]) => ({
        date,
        slots,
      }));

      return res.json({ bookedDates });
    }

    const requestedDate = new Date(date as string);
    const startOfDay = new Date(requestedDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(requestedDate.setHours(23, 59, 59, 999));

    const existingBookings = await prisma.booking.findMany({
      where: {
        eventDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: {
          in: ["PENDING", "CONFIRMED"],
        },
        ...(type && { type: type as any }),
      },
      select: {
        startTime: true,
        endTime: true,
        duration: true,
        type: true,
      },
    });

    // Studio hours: 7 AM to 10 PM
    const studioHours = {
      start: "07:00",
      end: "22:00",
    };

    res.json({
      date: date,
      studioHours,
      existingBookings,
      bookedSlots: existingBookings.map((b) => b.startTime),
      isFullyBooked: existingBookings.length >= 4, // 4 slots per day
    });
  } catch (error) {
    console.error("Check availability error:", error);
    res.status(500).json({ error: "Failed to check availability" });
  }
});

// ============================================
// DELETE BOOKING (Admin only)
// ============================================

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);

      await prisma.booking.delete({
        where: { id },
      });

      res.json({ message: "Booking deleted successfully" });
    } catch (error) {
      console.error("Delete booking error:", error);
      res.status(500).json({ error: "Failed to delete booking" });
    }
  }
);

export default router;

