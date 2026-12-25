import { Router } from "express";
import { authRoutes } from "../modules/auth/index.js";
import { courseRoutes } from "../modules/course/index.js";
import { enrollmentRoutes } from "../modules/enrollment/enrollment.routes.js";
import { paymentRoutes } from "../modules/payment/payment.routes.js";
import { adminRoutes } from "../modules/admin/index.js";

const router = Router();

router.use("/auth", authRoutes);

router.use("/courses", courseRoutes);

router.use("/enrollments", enrollmentRoutes);

router.use("/payments", paymentRoutes);

router.use("/admin", adminRoutes);

export default router;
