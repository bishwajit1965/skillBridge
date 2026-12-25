import type { Request, Response } from "express";
import { getAdminDashboardService } from "./admin.service.js";

export const getAdminDashboard = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const dashboard = await getAdminDashboardService();

    res.status(200).json({
      success: true,
      message: "Admin dashboard data retrieved successfully",
      data: dashboard,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve admin dashboard data",
    });
  }
};
