import { Router } from "express";
import {
  createCourse,
  getInstructorCourses,
  getPublishedCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  getAllCourses,
  updateCourseStatus,
} from "./course.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { USER_ROLES } from "../../constants/roles.js";

const router = Router();

// Public routes
router.get("/", getPublishedCourses);

router.get("/:id", getCourseById);

// Admin-only routes
router.get(
  "/admin/all",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  getAllCourses,
);

router.patch(
  "/admin/:id/status",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  updateCourseStatus,
);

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
