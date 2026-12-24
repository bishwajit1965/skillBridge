export type UserRole = "STUDENT" | "INSTRUCTOR" | "ADMIN";

export interface IUser {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  profileImage?: string;
  isVerified: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
