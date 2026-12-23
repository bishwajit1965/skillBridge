import mongoose, { Schema } from "mongoose";
import type { ICourse } from "./course.interface.js";
import {
  COURSE_LEVEL_VALUES,
  COURSE_STATUS_VALUES,
  COURSE_STATUSES,
} from "../../constants/course.js";

const courseSchema = new Schema<ICourse>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    level: {
      type: String,
      enum: COURSE_LEVEL_VALUES,
      required: true,
    },
    language: {
      type: String,
      required: true,
      trim: true,
    },
    thumbnail: {
      type: String,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    duration: {
      type: Number,
      required: true,
      min: 0,
    },
    instructor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: COURSE_STATUS_VALUES,
      default: COURSE_STATUSES.DRAFT,
    },
  },
  { timestamps: true },
);

export const Course = mongoose.model<ICourse>("Course", courseSchema);
