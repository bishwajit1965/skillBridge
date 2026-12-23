import type { Request, Response } from "express";
import { createEnrollmentSchema } from "./enrollment.validation.js";
import {
  createEnrollmentService,
  getStudentEnrollmentsService,
} from "./enrollment.service.js";
import { ENROLLMENT_STATUSES } from "../../constants/enrollment.js";

const handleError = (res: Response, error: unknown): void => {
  const message =
    error instanceof Error ? error.message : "Something went wrong";

  const statusCode =
    message === "Published course not found"
      ? 404
      : message === "Invalid course ID"
        ? 400
        : message === "You have already enrolled in this course"
          ? 409
          : 500;

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export const createEnrollment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const parsed = createEnrollmentSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: parsed.error.issues,
      });
      return;
    }

    const enrollment = await createEnrollmentService(
      parsed.data.courseId,
      req.user!.userId,
    );

    res.status(201).json({
      success: true,
      message:
        enrollment.status === ENROLLMENT_STATUSES.ENROLLED
          ? "Course enrollment successful"
          : "Enrollment created. Payment is pending",
      data: enrollment,
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const getStudentEnrollments = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const enrollments = await getStudentEnrollmentsService(req.user!.userId);

    res.status(200).json({
      success: true,
      data: enrollments,
    });
  } catch (error) {
    handleError(res, error);
  }
};
