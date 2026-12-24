import type { Request, Response } from "express";
import { randomBytes } from "node:crypto";
import { loginSchema, registerSchema } from "./auth.validation.js";
import {
  getGoogleAuthUrlService,
  googleLoginService,
  loginUserService,
  registerUserService,
} from "./auth.service.js";
import { authConfig } from "../../config/auth.js";
import { generateAccessToken } from "../../utils/token.js";
import jwt from "jsonwebtoken";
const cookieSameSite = authConfig.isProduction ? "none" : "lax";

export const registerUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const user = await registerUserService(validation.data);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: user,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registration failed";

    res.status(message.includes("already exists") ? 409 : 500).json({
      success: false,
      message,
    });
  }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await loginUserService(validation.data);

    res.cookie("accessToken", result.accessToken, {
      httpOnly: true,
      secure: authConfig.isProduction,
      sameSite: cookieSameSite,
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: authConfig.isProduction,
      sameSite: cookieSameSite,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";

    res.status(message === "Invalid email or password" ? 401 : 500).json({
      success: false,
      message,
    });
  }
};

export const logoutUser = (_req: Request, res: Response): void => {
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: authConfig.isProduction,
    sameSite: cookieSameSite,
  });

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: authConfig.isProduction,
    sameSite: cookieSameSite,
  });

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

export const refreshAccessToken = (req: Request, res: Response): void => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      res.status(401).json({
        success: false,
        message: "Refresh token required",
      });
      return;
    }

    const decoded = jwt.verify(refreshToken, authConfig.refreshTokenSecret);

    if (typeof decoded === "string" || !decoded.userId || !decoded.role) {
      res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
      return;
    }

    const accessToken = generateAccessToken({
      userId: decoded.userId,
      role: decoded.role,
    });

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: authConfig.isProduction,
      sameSite: cookieSameSite,
      maxAge: 15 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "Access token refreshed",
    });
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token",
    });
  }
};

export const getCurrentUser = (req: Request, res: Response): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  res.status(200).json({
    success: true,
    message: "Current user retrieved successfully",
    data: {
      userId: req.user.userId,
      role: req.user.role,
    },
  });
};

// Start Google OAuth
export const googleAuth = (req: Request, res: Response): void => {
  try {
    const state = randomBytes(32).toString("hex");

    const authUrl = getGoogleAuthUrlService(state);

    res.cookie("googleOAuthState", state, {
      httpOnly: true,
      secure: authConfig.isProduction,
      sameSite: cookieSameSite,
      maxAge: 10 * 60 * 1000,
      path: "/",
    });

    res.redirect(authUrl);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Google authentication failed";

    res.status(500).json({
      success: false,
      message,
    });
  }
};

// Google OAuth callback
export const googleAuthCallback = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";

  try {
    const { code, state } = req.query;
    const savedState = req.cookies?.googleOAuthState;

    if (
      typeof code !== "string" ||
      typeof state !== "string" ||
      !savedState ||
      state !== savedState
    ) {
      res.clearCookie("googleOAuthState", {
        httpOnly: true,
        secure: authConfig.isProduction,
        sameSite: cookieSameSite,
        path: "/",
      });

      res.redirect(`${clientUrl}/login?error=google_auth_failed`);
      return;
    }

    const result = await googleLoginService(code);

    res.cookie("accessToken", result.accessToken, {
      httpOnly: true,
      secure: authConfig.isProduction,
      sameSite: cookieSameSite,
      maxAge: 15 * 60 * 1000,
      path: "/",
    });

    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: authConfig.isProduction,
      sameSite: cookieSameSite,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    res.clearCookie("googleOAuthState", {
      httpOnly: true,
      secure: authConfig.isProduction,
      sameSite: cookieSameSite,
      path: "/",
    });

    res.redirect(`${clientUrl}/?google=success`);
  } catch (error) {
    console.error("Google OAuth error:", error);

    res.clearCookie("googleOAuthState", {
      httpOnly: true,
      secure: authConfig.isProduction,
      sameSite: cookieSameSite,
      path: "/",
    });

    res.redirect(`${clientUrl}/login?error=google_auth_failed`);
  }
};
