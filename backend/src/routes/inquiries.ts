import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import prisma from "../utils/prisma";
import { authenticate, authorize } from "../middleware/auth";
import { sendEmail, sendAdminEmail } from "../utils/email";

const router = Router();

// ============================================
// SUBMIT INQUIRY (Public - Contact Form)
// ============================================

router.post(
  "/",
  [
    body("name").trim().notEmpty(),
    body("email").isEmail(),
    body("phone").optional().trim(),
    body("subject").optional().trim(),
    body("message").trim().notEmpty(),
    body("interestedIn").optional().trim(),
    body("preferredTime").optional().trim(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, email, phone, subject, message, interestedIn, preferredTime } = req.body;

      const inquiry = await prisma.inquiry.create({
        data: {
          name,
          email,
          phone,
          subject,
          message,
          interestedIn,
          preferredTime,
        },
      });

      // Send confirmation email to user (async)
      sendEmail(email, "inquiryConfirmation", name, subject || "General Inquiry").catch(
        (err) => console.error("Failed to send inquiry confirmation:", err)
      );

      // Notify admin about new inquiry (async)
      sendAdminEmail("inquiryNotification", { name, email, phone, subject, message }).catch(
        (err) => console.error("Failed to send admin notification:", err)
      );

      res.status(201).json({
        message: "Thank you for your inquiry! We will get back to you soon.",
        inquiryId: inquiry.id,
      });
    } catch (error) {
      console.error("Submit inquiry error:", error);
      res.status(500).json({ error: "Failed to submit inquiry" });
    }
  }
);

// ============================================
// GET ALL INQUIRIES (Admin)
// ============================================

router.get("/", authenticate, authorize("ADMIN", "STAFF"), async (req: Request, res: Response) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const where: any = {};
    if (status) where.status = status;

    const [inquiries, total] = await Promise.all([
      prisma.inquiry.findMany({
        where,
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { createdAt: "desc" },
      }),
      prisma.inquiry.count({ where }),
    ]);

    res.json({
      inquiries,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Get inquiries error:", error);
    res.status(500).json({ error: "Failed to get inquiries" });
  }
});

// ============================================
// UPDATE INQUIRY STATUS
// ============================================

router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN", "STAFF"),
  [body("status").isIn(["NEW", "CONTACTED", "CONVERTED", "CLOSED"])],
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const { status, notes } = req.body;

      const inquiry = await prisma.inquiry.update({
        where: { id },
        data: { status, notes },
      });

      res.json({ message: "Inquiry updated successfully", inquiry });
    } catch (error) {
      console.error("Update inquiry error:", error);
      res.status(500).json({ error: "Failed to update inquiry" });
    }
  }
);

// ============================================
// DELETE INQUIRY
// ============================================

router.delete("/:id", authenticate, authorize("ADMIN"), async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    await prisma.inquiry.delete({
      where: { id },
    });

    res.json({ message: "Inquiry deleted successfully" });
  } catch (error) {
    console.error("Delete inquiry error:", error);
    res.status(500).json({ error: "Failed to delete inquiry" });
  }
});

export default router;

