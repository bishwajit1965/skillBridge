import type { Request, Response } from "express";
import { z } from "zod";
import { createCourseSchema, updateCourseSchema } from "./course.validation.js";
import {
  createCourseService,
  getInstructorCoursesService,
  getPublishedCoursesService,
  getCourseByIdService,
  updateCourseService,
  deleteCourseService,
  updateCourseStatusService,
  getAllCoursesService,
} from "./course.service.js";
import { COURSE_STATUS_VALUES } from "../../constants/course.js";

const adminStatusSchema = z.object({
  status: z.enum(COURSE_STATUS_VALUES),
});

const handleError = (res: Response, error: unknown) => {
  const message =
    error instanceof Error ? error.message : "Something went wrong";

  const statusCode = message.includes("not found")
    ? 404
    : message.includes("Invalid course ID")
      ? 400
      : 500;

  res.status(statusCode).json({
    success: false,
    message,
  });
};

const getCourseId = (req: Request): string => {
  const id = req.params.id;
  if (typeof id !== "string") {
    throw new Error("Invalid course ID");
  }
  return id;
};

// Create course
export const createCourse = async (req: Request, res: Response) => {
  try {
    const payload = createCourseSchema.parse(req.body);

    const course = await createCourseService(payload, req.user!.userId);

    res.status(201).json({
      success: true,
      message: "Course created successfully",
      data: course,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
      return;
    }

    handleError(res, error);
  }
};

// Get instructor's courses
export const getInstructorCourses = async (req: Request, res: Response) => {
  try {
    // Non-null assertion operator -> ! 👉 (req.user!.userId)
    // It tells TypeScript that a value is not null or undefined
    const courses = await getInstructorCoursesService(req.user!.userId);

    res.status(200).json({
      success: true,
      data: courses,
    });
  } catch (error) {
    handleError(res, error);
  }
};

// Get all published courses
export const getPublishedCourses = async (_req: Request, res: Response) => {
  try {
    const courses = await getPublishedCoursesService();

    res.status(200).json({
      success: true,
      data: courses,
    });
  } catch (error) {
    handleError(res, error);
  }
};

// Get single published course
export const getCourseById = async (req: Request, res: Response) => {
  try {
    const course = await getCourseByIdService(getCourseId(req));

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    handleError(res, error);
  }
};

// Update course
export const updateCourse = async (req: Request, res: Response) => {
  try {
    const payload = updateCourseSchema.parse(req.body);

    const course = await updateCourseService(
      getCourseId(req),
      req.user!.userId,
      payload,
    );

    res.status(200).json({
      success: true,
      message: "Course updated successfully",
      data: course,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
      return;
    }

    handleError(res, error);
  }
};

// Delete course
export const deleteCourse = async (req: Request, res: Response) => {
  try {
    await deleteCourseService(getCourseId(req), req.user!.userId);

    res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    handleError(res, error);
  }
};

// Admin: Get all courses
export const getAllCourses = async (_req: Request, res: Response) => {
  try {
    const courses = await getAllCoursesService();

    res.status(200).json({
      success: true,
      data: courses,
    });
  } catch (error) {
    handleError(res, error);
  }
};

// Admin: Update course status
export const updateCourseStatus = async (req: Request, res: Response) => {
  try {
    const { status } = adminStatusSchema.parse(req.body);

    const course = await updateCourseStatusService(getCourseId(req), status);

    res.status(200).json({
      success: true,
      message: `Course status changed to ${status}`,
      data: course,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        message: "Invalid course status",
        errors: error.issues,
      });
      return;
    }

    handleError(res, error);
  }
};
