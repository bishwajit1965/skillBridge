import mongoose from "mongoose";
import type { PaymentStatus } from "../../constants/payment.js";

export interface IPayment {
  enrollment: mongoose.Types.ObjectId;
  student: mongoose.Types.ObjectId;
  amount: number;
  transactionId: string;
  status: PaymentStatus;
  gatewayResponse?: Record<string, unknown>;
  createdAt?: Date;
  updatedAt?: Date;
}
