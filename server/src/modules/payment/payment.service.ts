import { randomBytes } from "node:crypto";
import Enrollment from "../enrollment/enrollment.model.js";
import { Course } from "../course/course.model.js";
import { User } from "../user/user.model.js";
import Payment from "./payment.model.js";
import { paymentConfig } from "../../config/payment.js";
import { ENROLLMENT_STATUSES } from "../../constants/enrollment.js";
import { PAYMENT_STATUSES } from "../../constants/payment.js";
import mongoose from "mongoose";

interface SSLCommerzValidationResponse {
  status?: string;
  tran_id?: string;
  val_id?: string;
  amount?: string;
  currency?: string;
  currency_type?: string;
  risk_level?: string;
  risk_title?: string;
}

interface SSLCommerzTransactionResponse {
  APIConnect?: string;
  no_of_trans_found?: number;
  element?: Array<{
    tran_id?: string;
    val_id?: string;
    status?: string;
    amount?: string;
    currency_type?: string;
    risk_level?: string;
    risk_title?: string;
  }>;
}

export const initiatePaymentService = async (
  enrollmentId: string,
  studentId: string,
) => {
  // 1. Find enrollment belonging to the logged-in student.
  const enrollment = await Enrollment.findOne({
    _id: enrollmentId,
    student: studentId,
  });

  if (!enrollment) {
    throw new Error("Enrollment not found");
  }

  if (enrollment.status !== ENROLLMENT_STATUSES.PENDING_PAYMENT) {
    throw new Error("This enrollment is not awaiting payment");
  }

  // 2. Retrieve actual course price from the database.
  const course = await Course.findById(enrollment.course);

  if (!course || course.price <= 0) {
    throw new Error("Invalid paid course");
  }

  // 3. Retrieve authenticated student's details.
  const student = await User.findById(studentId);

  if (!student) {
    throw new Error("Student not found");
  }

  // 4. Generate a unique transaction ID.
  const transactionId = `SB-${Date.now()}-${randomBytes(4).toString("hex")}`;

  // 5. Create a pending payment record.
  const payment = await Payment.create({
    enrollment: enrollment._id,
    student: student._id,
    amount: course.price,
    transactionId,
    status: PAYMENT_STATUSES.PENDING,
  });

  try {
    // 6. Prepare SSLCommerz request.
    const params = new URLSearchParams({
      store_id: paymentConfig.storeId,
      store_passwd: paymentConfig.storePassword,
      total_amount: String(course.price),
      currency: "BDT",
      tran_id: transactionId,

      success_url: `${paymentConfig.serverUrl}/api/v1/payments/success`,
      fail_url: `${paymentConfig.serverUrl}/api/v1/payments/fail`,
      cancel_url: `${paymentConfig.serverUrl}/api/v1/payments/cancel`,
      ipn_url: `${paymentConfig.serverUrl}/api/v1/payments/ipn`,

      cus_name: student.name,
      cus_email: student.email,
      cus_add1: "Test Address",
      cus_city: "Dhaka",
      cus_postcode: "1000",
      cus_country: "Bangladesh",
      cus_phone: "01700000000",

      shipping_method: "NO",
      product_name: course.title,
      product_category: course.category,
      product_profile: "general",
      num_of_item: "1",
    });

    // 7. Send request to SSLCommerz.
    const apiUrl = paymentConfig.isLive
      ? "https://securepay.sslcommerz.com/gwprocess/v4/api.php"
      : "https://sandbox.sslcommerz.com/gwprocess/v4/api.php";

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    if (!response.ok) {
      throw new Error("SSLCommerz API request failed");
    }

    const responseText = await response.text();

    console.log("SSLCommerz HTTP Status:", response.status);
    console.log("SSLCommerz Response:", responseText);

    const gatewayData = JSON.parse(responseText) as {
      status?: string;
      GatewayPageURL?: string;
      failedreason?: string;
    };

    if (gatewayData.status !== "SUCCESS" || !gatewayData.GatewayPageURL) {
      throw new Error("Unable to initiate SSLCommerz payment");
    }

    // 8. Save gateway response.
    payment.gatewayResponse = gatewayData;
    await payment.save();

    return {
      payment,
      paymentUrl: gatewayData.GatewayPageURL,
    };
  } catch (error) {
    payment.status = PAYMENT_STATUSES.FAILED;
    await payment.save();

    throw error;
  }
};

export const verifyPaymentService = async (
  transactionId: string,
  validationId: string,
) => {
  if (!transactionId || !validationId) {
    throw new Error("Transaction ID and validation ID are required");
  }

  // 1. Find our pending payment.
  const payment = await Payment.findOne({ transactionId });

  if (!payment) {
    throw new Error("Payment not found");
  }

  // 2. Already processed? Return without processing again.
  if (payment.status === PAYMENT_STATUSES.PAID) {
    return payment;
  }

  if (payment.status !== PAYMENT_STATUSES.PENDING) {
    throw new Error("Payment is not pending");
  }

  // 3. Call SSLCommerz Validation API.
  const validationUrl = paymentConfig.isLive
    ? "https://securepay.sslcommerz.com/validator/api/validationserverAPI.php"
    : "https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php";

  const params = new URLSearchParams({
    val_id: validationId,
    store_id: paymentConfig.storeId,
    store_passwd: paymentConfig.storePassword,
    format: "json",
  });

  const response = await fetch(`${validationUrl}?${params.toString()}`);

  if (!response.ok) {
    throw new Error("SSLCommerz validation request failed");
  }

  const validationData =
    (await response.json()) as SSLCommerzValidationResponse;

  // 4. Verify transaction details.
  const validStatus = ["VALID", "VALIDATED"].includes(
    validationData.status ?? "",
  );

  const validAmount =
    Number(validationData.amount).toFixed(2) === payment.amount.toFixed(2);

  const validCurrency =
    (validationData.currency_type ?? validationData.currency) === "BDT";

  if (
    !validStatus ||
    validationData.tran_id !== transactionId ||
    validationData.val_id !== validationId ||
    !validAmount ||
    !validCurrency
  ) {
    throw new Error("SSLCommerz transaction validation failed");
  }

  // Reject high-risk transactions before updating either record.
  if (String(validationData.risk_level) === "1") {
    throw new Error(
      "Payment rejected: SSLCommerz identified this transaction as high risk",
    );
  }

  // 5. Update payment and enrollment together.
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const currentPayment = await Payment.findOne({
        transactionId,
      }).session(session);

      if (!currentPayment) {
        throw new Error("Payment not found");
      }

      if (currentPayment.status === PAYMENT_STATUSES.PAID) {
        return;
      }

      if (currentPayment.status !== PAYMENT_STATUSES.PENDING) {
        throw new Error("Payment is not pending");
      }

      currentPayment.status = PAYMENT_STATUSES.PAID;
      currentPayment.gatewayResponse = {
        ...(currentPayment.gatewayResponse ?? {}),
        validation: validationData,
      };

      await currentPayment.save({ session });

      const enrollmentUpdate = await Enrollment.updateOne(
        {
          _id: currentPayment.enrollment,
          student: currentPayment.student,
          status: ENROLLMENT_STATUSES.PENDING_PAYMENT,
        },
        {
          $set: { status: ENROLLMENT_STATUSES.ENROLLED },
        },
        { session },
      );

      if (enrollmentUpdate.modifiedCount !== 1) {
        throw new Error("Unable to update enrollment");
      }
    });
  } finally {
    await session.endSession();
  }

  return Payment.findOne({ transactionId });
};

export const getAdminDashboardService = async () => {
  const [
    enrolledStudents,
    totalEnrollments,
    totalPayments,
    paidPayments,
    paymentTransactions,
  ] = await Promise.all([
    Enrollment.distinct("student", {
      status: ENROLLMENT_STATUSES.ENROLLED,
    }),

    Enrollment.countDocuments({
      status: ENROLLMENT_STATUSES.ENROLLED,
    }),

    Payment.countDocuments(),

    Payment.aggregate([
      {
        $match: {
          status: PAYMENT_STATUSES.PAID,
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$amount" },
        },
      },
    ]),

    Payment.find()
      .populate("student", "name email")
      .populate({
        path: "enrollment",
        populate: {
          path: "course",
          select: "title",
        },
      })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  return {
    statistics: {
      totalEnrolledStudents: enrolledStudents.length,
      totalEnrollments,
      totalPayments,
      totalPaidAmount: paidPayments[0]?.totalAmount ?? 0,
    },
    payments: paymentTransactions,
  };
};
