import { Router } from "express";
import {
  createEnrollment,
  getStudentEnrollments,
} from "./enrollment.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { USER_ROLES } from "../../constants/roles.js";

const router = Router();

// Student-only routes
router.post("/", authenticate, authorize(USER_ROLES.STUDENT), createEnrollment);

router.get(
  "/my-enrollments",
  authenticate,
  authorize(USER_ROLES.STUDENT),
  getStudentEnrollments,
);

export const enrollmentRoutes = router;
