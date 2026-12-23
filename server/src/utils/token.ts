import jwt from "jsonwebtoken";
import { authConfig } from "../config/auth.js";

interface TokenPayload {
  userId: string;
  role: "STUDENT" | "INSTRUCTOR" | "ADMIN";
}

export const generateAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, authConfig.accessTokenSecret, {
    expiresIn: authConfig.accessTokenExpiresIn as NonNullable<
      jwt.SignOptions["expiresIn"]
    >,
  });
};

export const generateRefreshToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, authConfig.refreshTokenSecret, {
    expiresIn: authConfig.refreshTokenExpiresIn as NonNullable<
      jwt.SignOptions["expiresIn"]
    >,
  });
};
