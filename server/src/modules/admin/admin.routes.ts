import { Router } from "express";
import { getAdminDashboard } from "./admin.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { USER_ROLES } from "../../constants/roles.js";

const router = Router();

router.get(
  "/dashboard",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  getAdminDashboard,
);

export const adminRoutes = router;
