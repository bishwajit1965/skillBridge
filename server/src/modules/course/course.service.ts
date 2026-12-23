import mongoose from "mongoose";
import { Course } from "./course.model.js";
import type {
  CreateCourseInput,
  UpdateCourseInput,
} from "./course.validation.js";

export const createCourseService = async (
  payload: CreateCourseInput,
  instructorId: string,
) => {
  const { thumbnail, ...coursePayload } = payload;

  return await Course.create({
    ...coursePayload,
    ...(thumbnail !== undefined ? { thumbnail } : {}),
    instructor: new mongoose.Types.ObjectId(instructorId),
  });
};

export const getInstructorCoursesService = async (instructorId: string) => {
  return await Course.find({ instructor: instructorId }).sort({
    createdAt: -1,
  });
};

export const getPublishedCoursesService = async () => {
  return await Course.find({ status: "PUBLISHED" })
    .populate("instructor", "name profileImage")
    .sort({ createdAt: -1 });
};

export const getCourseByIdService = async (courseId: string) => {
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw new Error("Invalid course ID");
  }

  const course = await Course.findOne({
    _id: courseId,
    status: "PUBLISHED",
  }).populate("instructor", "name profileImage");

  if (!course) {
    throw new Error("Course not found");
  }

  return course;
};

export const updateCourseService = async (
  courseId: string,
  instructorId: string,
  payload: UpdateCourseInput,
) => {
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw new Error("Invalid course ID");
  }

  const course = await Course.findOneAndUpdate(
    { _id: courseId, instructor: instructorId },
    { $set: payload },
    { returnDocument: "after", runValidators: true },
  );

  if (!course) {
    throw new Error("Course not found or access denied");
  }

  return course;
};

export const deleteCourseService = async (
  courseId: string,
  instructorId: string,
) => {
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw new Error("Invalid course ID");
  }

  const course = await Course.findOneAndDelete({
    _id: courseId,
    instructor: instructorId,
  });

  if (!course) {
    throw new Error("Course not found or access denied");
  }

  return course;
};

export const getAllCoursesService = async () => {
  return await Course.find()
    .populate("instructor", "name email")
    .sort({ createdAt: -1 });
};

export const updateCourseStatusService = async (
  courseId: string,
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED",
) => {
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw new Error("Invalid course ID");
  }

  const course = await Course.findByIdAndUpdate(
    courseId,
    { $set: { status } },
    { returnDocument: "after", runValidators: true },
  );

  if (!course) {
    throw new Error("Course not found");
  }

  return course;
};
