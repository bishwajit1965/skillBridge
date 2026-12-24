import { Router } from "express";
import {
  getCurrentUser,
  googleAuth,
  googleAuthCallback,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
} from "./auth.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", registerUser);

router.post("/login", loginUser);

router.post("/logout", logoutUser);

router.post("/refresh", refreshAccessToken);

router.get("/me", authenticate, getCurrentUser);

router.get("/google", googleAuth);

router.get("/google/callback", googleAuthCallback);

export const authRoutes = router;
