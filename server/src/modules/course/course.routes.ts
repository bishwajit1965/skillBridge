import { Router } from "express";
import {
  createCourse,
  getInstructorCourses,
  getPublishedCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
} from "./course.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { USER_ROLES } from "../../constants/roles.js";

const router = Router();

// Public routes
router.get("/", getPublishedCourses);

router.get("/:id", getCourseById);

// Instructor-only routes
router.post("/", authenticate, authorize(USER_ROLES.INSTRUCTOR), createCourse);

router.get(
  "/instructor/my-courses",
  authenticate,
  authorize(USER_ROLES.INSTRUCTOR),
  getInstructorCourses,
);

router.patch(
  "/:id",
  authenticate,
  authorize(USER_ROLES.INSTRUCTOR),
  updateCourse,
);

router.delete(
  "/:id",
  authenticate,
  authorize(USER_ROLES.INSTRUCTOR),
  deleteCourse,
);

export const courseRoutes = router;
