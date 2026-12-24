"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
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
  const pathname = usePathname();

  const [dashboard, setDashboard] = useState("");
  const [loading, setLoading] = useState(true);

  const getLinkClass = (href: string) => {
    const isActive = pathname === href || pathname.startsWith(`${href}/`);

    return isActive
      ? "font-semibold text-indigo-600 border-b-2 border-indigo-600 pb-1"
      : "text-gray-600 hover:text-indigo-600 transition";
  };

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
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link
          href="/"
          className="flex items-center gap-x-2 text-lg font-extrabold uppercase tracking-[0.2rem] text-indigo-600 lg:text-2xl"
        >
          <LucideGraduationCap size={30} />
          Skill Bridge
        </Link>

        <div className="hidden items-center gap-8 text-sm font-medium md:flex">
          <Link href="/courses" className={getLinkClass("/courses")}>
            Explore Courses
          </Link>

          {!loading &&
            (dashboard ? (
              <>
                <Link href={dashboard} className={getLinkClass(dashboard)}>
                  Dashboard
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-gray-600 transition hover:text-red-600"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login" className={getLinkClass("/login")}>
                Sign In
              </Link>
            ))}
        </div>

        {!loading && !dashboard && (
          <Link
            href="/register"
            className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition ${
              pathname === "/register"
                ? "bg-indigo-700 text-white"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            }`}
          >
            Get Started
          </Link>
        )}
      </nav>
    </header>
  );
}
