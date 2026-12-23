import mongoose from "mongoose";
import type { EnrollmentStatus } from "../../constants/enrollment.js";

export interface IEnrollment {
  student: mongoose.Types.ObjectId;
  course: mongoose.Types.ObjectId;
  status: EnrollmentStatus;
  createdAt?: Date;
  updatedAt?: Date;
}
