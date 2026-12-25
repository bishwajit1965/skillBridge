import { Router } from "express";
import {
  cancelPayment,
  failPayment,
  getAdminDashboard,
  initiatePayment,
  successPayment,
} from "./payment.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { USER_ROLES } from "../../constants/roles.js";

const router = Router();

router.post(
  "/initiate",
  authenticate,
  authorize(USER_ROLES.STUDENT),
  initiatePayment,
);

// SSLCommerz callbacks (public routes)
router.post("/success", successPayment);

router.post("/fail", failPayment);

router.post("/cancel", cancelPayment);

router.get(
  "/dashboard",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  getAdminDashboard,
);

export const paymentRoutes = router;
