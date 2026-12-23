"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LucideGraduationCap, LogOut } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const dashboardRoutes: Record<string, string> = {
  STUDENT: "/dashboard/student",
  INSTRUCTOR: "/dashboard/instructor",
  ADMIN: "/dashboard/admin",
};

export default function Navbar() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        let response = await fetch(`${API_URL}/auth/me`, {
          credentials: "include",
        });

        if (response.status === 401) {
          const refresh = await fetch(`${API_URL}/auth/refresh`, {
            method: "POST",
            credentials: "include",
          });

          if (refresh.ok) {
            response = await fetch(`${API_URL}/auth/me`, {
              credentials: "include",
            });
          }
        }

        if (response.ok) {
          const result = await response.json();
          setDashboard(dashboardRoutes[result.data?.role] || "");
        }
      } catch (error) {
        console.error("Authentication check failed:", error);
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, []);

  async function handleLogout() {
    try {
      const response = await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      setDashboard("");
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <header className="border-b border-gray-100 bg-white sticky top-0 shadow-xl z-50">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link
          href="/"
          className="flex items-center gap-x-2 text-lg font-extrabold uppercase tracking-[0.2rem] text-indigo-600 lg:text-2xl"
        >
          <LucideGraduationCap size={30} />
          Skill Bridge
        </Link>

        <div className="hidden items-center gap-8 text-sm font-medium text-gray-600 md:flex">
          <Link href="/courses" className="hover:text-indigo-600">
            Explore Courses
          </Link>

          {!loading &&
            (dashboard ? (
              <>
                <Link href={dashboard} className="hover:text-indigo-600">
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 hover:text-red-600"
                >
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <Link href="/login" className="hover:text-indigo-600">
                Sign In
              </Link>
            ))}
        </div>

        {!loading && !dashboard && (
          <Link
            href="/register"
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Get Started
          </Link>
        )}
      </nav>
    </header>
  );
}
