import type { Request, Response } from "express";
import { initiatePaymentSchema } from "./payment.validation.js";
import {
  getAdminDashboardService,
  initiatePaymentService,
  verifyPaymentService,
} from "./payment.service.js";
import { PAYMENT_STATUSES } from "../../constants/payment.js";
import { paymentConfig } from "../../config/payment.js";
import Payment from "./payment.model.js";

export const initiatePayment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const parsed = initiatePaymentSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: parsed.error.issues,
      });
      return;
    }

    const result = await initiatePaymentService(
      parsed.data.enrollmentId,
      req.user!.userId,
    );

    res.status(200).json({
      success: true,
      message: "Payment initiated successfully",
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Payment initiation failed";

    const statusCode =
      message === "Enrollment not found" || message === "Student not found"
        ? 404
        : message === "This enrollment is not awaiting payment" ||
            message === "Invalid paid course"
          ? 400
          : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

export const successPayment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    console.log("SSLCommerz callback:", req.body);

    const { tran_id, val_id, status } = req.body;

    if (!tran_id || !val_id || status !== "VALID") {
      res.status(400).json({
        success: false,
        message: "Invalid payment callback",
      });
      return;
    }

    const payment = await verifyPaymentService(tran_id, val_id);

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      data: payment,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Payment verification failed";

    console.error("Payment verification error:", message);

    res.status(400).json({
      success: false,
      message,
    });
  }
};

export const failPayment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { tran_id } = req.body;

    if (!tran_id) {
      res.status(400).json({
        success: false,
        message: "Transaction ID is required",
      });
      return;
    }

    const payment = await Payment.findOne({
      transactionId: tran_id,
      status: PAYMENT_STATUSES.PENDING,
    });

    if (payment) {
      payment.status = PAYMENT_STATUSES.FAILED;
      await payment.save();
    }

    res.redirect(`${paymentConfig.clientUrl}/payment/failed`);
  } catch {
    res.status(500).json({
      success: false,
      message: "Payment failure processing failed",
    });
  }
};

export const cancelPayment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { tran_id } = req.body;

    if (!tran_id) {
      res.status(400).json({
        success: false,
        message: "Transaction ID is required",
      });
      return;
    }

    const payment = await Payment.findOne({
      transactionId: tran_id,
      status: PAYMENT_STATUSES.PENDING,
    });

    if (payment) {
      payment.status = PAYMENT_STATUSES.CANCELLED;
      await payment.save();
    }

    res.redirect(`${paymentConfig.clientUrl}/payment/cancelled`);
  } catch {
    res.status(500).json({
      success: false,
      message: "Payment cancellation processing failed",
    });
  }
};

export const getAdminDashboard = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const dashboard = await getAdminDashboardService();

    res.status(200).json({
      success: true,
      message: "Admin dashboard data retrieved successfully",
      data: dashboard,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve admin dashboard data",
    });
  }
};
