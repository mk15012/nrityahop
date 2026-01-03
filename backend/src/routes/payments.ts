import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import prisma from "../utils/prisma";
import { authenticate, authorize } from "../middleware/auth";
import Razorpay from "razorpay";
import crypto from "crypto";

const router = Router();

// Initialize Razorpay (optional - only if keys are provided)
let razorpay: Razorpay | null = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

router.use(authenticate);

// ============================================
// CREATE PAYMENT ORDER (Razorpay)
// ============================================

router.post(
  "/create-order",
  [
    body("amount").isDecimal({ decimal_digits: "0,2" }),
    body("subscriptionId").optional(),
    body("description").optional().trim(),
  ],
  async (req: Request, res: Response) => {
    try {
      if (!razorpay) {
        return res.status(503).json({ message: "Payment gateway not configured. Please contact admin." });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { amount, subscriptionId, description } = req.body;

      // Create Razorpay order
      const order = await razorpay.orders.create({
        amount: Math.round(parseFloat(amount) * 100), // Amount in paise
        currency: "INR",
        receipt: `order_${Date.now()}`,
        notes: {
          userId: req.user!.id,
          subscriptionId: subscriptionId || "",
          description: description || "Payment for dance classes",
        },
      });

      // Generate invoice number
      const invoiceCount = await prisma.payment.count();
      const invoiceNumber = `NH${new Date().getFullYear()}${String(invoiceCount + 1).padStart(6, "0")}`;

      // Create payment record
      const payment = await prisma.payment.create({
        data: {
          userId: req.user!.id,
          subscriptionId,
          amount: parseFloat(amount),
          status: "PENDING",
          razorpayOrderId: order.id,
          invoiceNumber,
          description,
        },
      });

      res.json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        paymentId: payment.id,
        key: process.env.RAZORPAY_KEY_ID,
      });
    } catch (error) {
      console.error("Create order error:", error);
      res.status(500).json({ error: "Failed to create payment order" });
    }
  }
);

// ============================================
// VERIFY PAYMENT
// ============================================

router.post(
  "/verify",
  [
    body("razorpay_order_id").notEmpty(),
    body("razorpay_payment_id").notEmpty(),
    body("razorpay_signature").notEmpty(),
  ],
  async (req: Request, res: Response) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

      // Verify signature
      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
        .update(body)
        .digest("hex");

      if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({ error: "Invalid payment signature" });
      }

      // Update payment record
      const payment = await prisma.payment.update({
        where: { razorpayOrderId: razorpay_order_id },
        data: {
          status: "COMPLETED",
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          method: "RAZORPAY",
          paidAt: new Date(),
        },
      });

      // If linked to subscription, activate it
      if (payment.subscriptionId) {
        await prisma.subscription.update({
          where: { id: payment.subscriptionId },
          data: { status: "ACTIVE" },
        });
      }

      res.json({ message: "Payment verified successfully", payment });
    } catch (error) {
      console.error("Verify payment error:", error);
      res.status(500).json({ error: "Failed to verify payment" });
    }
  }
);

// ============================================
// RECORD CASH PAYMENT (Admin/Staff)
// ============================================

router.post(
  "/cash",
  authorize("ADMIN", "STAFF"),
  [
    body("userId").notEmpty(),
    body("amount").isDecimal(),
    body("description").optional().trim(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { userId, amount, subscriptionId, description } = req.body;

      // Generate invoice number
      const invoiceCount = await prisma.payment.count();
      const invoiceNumber = `NH${new Date().getFullYear()}${String(invoiceCount + 1).padStart(6, "0")}`;

      const payment = await prisma.payment.create({
        data: {
          userId,
          subscriptionId,
          amount: parseFloat(amount),
          status: "COMPLETED",
          method: "CASH",
          invoiceNumber,
          description,
          paidAt: new Date(),
        },
        include: {
          user: {
            select: { firstName: true, lastName: true, email: true },
          },
        },
      });

      res.status(201).json({ message: "Cash payment recorded", payment });
    } catch (error) {
      console.error("Record cash payment error:", error);
      res.status(500).json({ error: "Failed to record payment" });
    }
  }
);

// ============================================
// GET ALL PAYMENTS (Admin)
// ============================================

router.get("/", authorize("ADMIN", "STAFF"), async (req: Request, res: Response) => {
  try {
    const { status, method, startDate, endDate, page = 1, limit = 20 } = req.query;

    const where: any = {};

    if (status) where.status = status;
    if (method) where.method = method;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate as string);
      if (endDate) where.createdAt.lte = new Date(endDate as string);
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          user: {
            select: { firstName: true, lastName: true, email: true },
          },
          subscription: true,
        },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { createdAt: "desc" },
      }),
      prisma.payment.count({ where }),
    ]);

    res.json({
      payments,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Get payments error:", error);
    res.status(500).json({ error: "Failed to get payments" });
  }
});

// ============================================
// GET MY PAYMENTS (Student)
// ============================================

router.get("/my", async (req: Request, res: Response) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { userId: req.user!.id },
      include: {
        subscription: true,
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ payments });
  } catch (error) {
    console.error("Get my payments error:", error);
    res.status(500).json({ error: "Failed to get payments" });
  }
});

export default router;

