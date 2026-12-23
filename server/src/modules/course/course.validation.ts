import { z } from "zod";
import { COURSE_LEVEL_VALUES } from "../../constants/course.js";

export const createCourseSchema = z.object({
  title: z.string().trim().min(5).max(150),
  description: z.string().trim().min(20),
  category: z.string().trim().min(2),
  level: z.enum(COURSE_LEVEL_VALUES),
  language: z.string().trim().min(2),
  thumbnail: z.string().url().optional(),
  price: z.number().min(0),
  duration: z.number().positive(),
});

export const updateCourseSchema = createCourseSchema.partial();

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
