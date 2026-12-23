import mongoose, { Schema } from "mongoose";
import type { IEnrollment } from "./enrollment.interface.js";
import {
  ENROLLMENT_STATUSES,
  ENROLLMENT_STATUS_VALUES,
} from "../../constants/enrollment.js";

const enrollmentSchema = new Schema<IEnrollment>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    status: {
      type: String,
      enum: ENROLLMENT_STATUS_VALUES,
      default: ENROLLMENT_STATUSES.PENDING_PAYMENT,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate enrollment by the same student in the same course.
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

const Enrollment = mongoose.model<IEnrollment>("Enrollment", enrollmentSchema);

export default Enrollment;
