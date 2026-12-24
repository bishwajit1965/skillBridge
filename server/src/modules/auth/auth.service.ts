import { OAuth2Client } from "google-auth-library";
import { User } from "../user/user.model.js";
import type { LoginInput, RegisterInput } from "./auth.validation.js";
import { authConfig } from "../../config/auth.js";
import { comparePassword, hashPassword } from "../../utils/password.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../../utils/token.js";

const googleClient = new OAuth2Client(
  authConfig.googleClientId,
  authConfig.googleClientSecret,
  authConfig.googleRedirectUri,
);

// Existing registration
export const registerUserService = async (payload: RegisterInput) => {
  const existingUser = await User.findOne({
    email: payload.email.toLowerCase(),
  });

  if (existingUser) {
    throw new Error("An account with this email already exists");
  }

  const hashedPassword = await hashPassword(payload.password);

  const user = await User.create({
    name: payload.name,
    email: payload.email,
    password: hashedPassword,
    role: "STUDENT",
  });

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
  };
};

// Existing login
export const loginUserService = async (payload: LoginInput) => {
  const user = await User.findOne({
    email: payload.email.toLowerCase(),
  }).select("+password");

  if (!user || typeof user.password !== "string") {
    throw new Error("Invalid email or password");
  }

  const isPasswordMatched = await comparePassword(
    payload.password,
    user.password,
  );

  if (!isPasswordMatched) {
    throw new Error("Invalid email or password");
  }

  const tokenPayload = {
    userId: user._id.toString(),
    role: user.role,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    },
    accessToken,
    refreshToken,
  };
};

// Generate Google authorization URL
export const getGoogleAuthUrlService = (state: string) => {
  if (
    !authConfig.googleClientId ||
    !authConfig.googleClientSecret ||
    !authConfig.googleRedirectUri
  ) {
    throw new Error("Google OAuth configuration is missing");
  }

  return googleClient.generateAuthUrl({
    redirect_uri: authConfig.googleRedirectUri,
    access_type: "online",
    scope: ["openid", "email", "profile"],
    state,
    prompt: "select_account",
  });
  // return googleClient.generateAuthUrl({
  //   access_type: "online",
  //   scope: ["openid", "email", "profile"],
  //   state,
  //   prompt: "select_account",
  // });
};

// Verify Google identity and authenticate user
export const googleLoginService = async (code: string) => {
  const { tokens } = await googleClient.getToken(code);

  if (!tokens.id_token) {
    throw new Error("Google ID token not received");
  }

  const ticket = await googleClient.verifyIdToken({
    idToken: tokens.id_token,
    audience: authConfig.googleClientId,
  });

  const payload = ticket.getPayload();

  if (!payload || !payload.email || payload.email_verified !== true) {
    throw new Error("Google account email is not verified");
  }

  const email = payload.email.toLowerCase();

  let user = await User.findOne({ email });

  if (!user) {
    user = await User.create({
      name: payload.name || email.split("@")[0] || email,
      email,
      ...(payload.picture ? { profileImage: payload.picture } : {}),
      role: "STUDENT",
      isVerified: true,
    });
  }

  const tokenPayload = {
    userId: user._id.toString(),
    role: user.role,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    },
    accessToken,
    refreshToken,
  };
};
