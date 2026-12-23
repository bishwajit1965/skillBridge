import mongoose from "mongoose";
import Enrollment from "./enrollment.model.js";
import { Course } from "../course/course.model.js";
import { COURSE_STATUSES } from "../../constants/course.js";
import { ENROLLMENT_STATUSES } from "../../constants/enrollment.js";

export const createEnrollmentService = async (
  courseId: string,
  studentId: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw new Error("Invalid course ID");
  }

  const course = await Course.findOne({
    _id: courseId,
    status: COURSE_STATUSES.PUBLISHED,
  });

  if (!course) {
    throw new Error("Published course not found");
  }

  const existingEnrollment = await Enrollment.findOne({
    student: studentId,
    course: courseId,
  });

  if (existingEnrollment) {
    throw new Error("You have already enrolled in this course");
  }

  const status =
    course.price === 0
      ? ENROLLMENT_STATUSES.ENROLLED
      : ENROLLMENT_STATUSES.PENDING_PAYMENT;

  return Enrollment.create({
    student: studentId,
    course: courseId,
    status,
  });
};

export const getStudentEnrollmentsService = async (studentId: string) => {
  return Enrollment.find({ student: studentId })
    .populate("course")
    .sort({ createdAt: -1 });
};
