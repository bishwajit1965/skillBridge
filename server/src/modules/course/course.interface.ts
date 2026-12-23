import type mongoose from "mongoose";
import type { CourseLevel, CourseStatus } from "../../constants/course.js";

export interface ICourse {
  title: string;
  description: string;
  category: string;
  level: CourseLevel;
  language: string;
  thumbnail?: string;
  price: number;
  duration: number;
  instructor: mongoose.Types.ObjectId;
  status: CourseStatus;
  createdAt?: Date;
  updatedAt?: Date;
}
