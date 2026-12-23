"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LucideCog } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

type UserRole = "STUDENT" | "INSTRUCTOR" | "ADMIN";

const dashboardRoutes: Record<UserRole, string> = {
  STUDENT: "/dashboard/student",
  INSTRUCTOR: "/dashboard/instructor",
  ADMIN: "/dashboard/admin",
};

export default function DashboardLink() {
  const [dashboardUrl, setDashboardUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          credentials: "include",
        });

        if (!response.ok) return;

        const result = await response.json();
        const role = result.data?.role as UserRole;

        if (role in dashboardRoutes) {
          setDashboardUrl(dashboardRoutes[role]);
        }
      } catch (error) {
        console.error("Unable to retrieve current user:", error);
      }
    };

    fetchCurrentUser();
  }, []);

  if (!dashboardUrl) return null;

  return (
    <Link
      href={dashboardUrl}
      className="mt-8 flex items-center gap-x-2 rounded-lg bg-orange-500 px-7 py-3.5 font-semibold text-white transition hover:bg-indigo-500 hover:text-white"
    >
      <LucideCog size={25} />
      Dashboard →
    </Link>
  );
}
