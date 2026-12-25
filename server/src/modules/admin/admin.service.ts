import Enrollment from "../enrollment/enrollment.model.js";
import Payment from "../payment/payment.model.js";
import { ENROLLMENT_STATUSES } from "../../constants/enrollment.js";
import { PAYMENT_STATUSES } from "../../constants/payment.js";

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