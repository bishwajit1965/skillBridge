import mongoose, { Schema } from "mongoose";
import type { IPayment } from "./payment.interface.js";
import {
  PAYMENT_STATUSES,
  PAYMENT_STATUS_VALUES,
} from "../../constants/payment.js";

const paymentSchema = new Schema<IPayment>(
  {
    enrollment: {
      type: Schema.Types.ObjectId,
      ref: "Enrollment",
      required: true,
    },
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    transactionId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    status: {
      type: String,
      enum: PAYMENT_STATUS_VALUES,
      default: PAYMENT_STATUSES.PENDING,
      required: true,
    },
    gatewayResponse: {
      type: Schema.Types.Mixed,
    },
  },
  { timestamps: true },
);

const Payment = mongoose.model<IPayment>("Payment", paymentSchema);

export default Payment;
