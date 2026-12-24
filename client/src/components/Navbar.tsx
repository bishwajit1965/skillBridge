"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LucideGraduationCap, LogOut, Menu, X } from "lucide-react";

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
  const [mobileOpen, setMobileOpen] = useState(false);

  const getLinkClass = (href: string) => {
    const isActive = pathname === href || pathname.startsWith(`${href}/`);

    return isActive
      ? "font-semibold text-indigo-600"
      : "text-gray-600 transition hover:text-indigo-600";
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
      setMobileOpen(false);
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error(error);
    }
  }

  const closeMobileMenu = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="flex items-center gap-x-2 text-lg font-extrabold uppercase tracking-[0.2rem] text-indigo-600 lg:text-2xl"
        >
          <LucideGraduationCap size={30} />
          Skill Bridge
        </Link>

        {/* Desktop Navigation */}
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
              <>
                <Link href="/login" className={getLinkClass("/login")}>
                  Sign In
                </Link>

                <Link
                  href="/register"
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Get Started
                </Link>
              </>
            ))}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-2 text-gray-700 transition hover:bg-gray-100 md:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="border-t border-gray-100 bg-white px-6 py-5 shadow-lg md:hidden">
          <div className="flex flex-col gap-5 text-sm font-medium">
            <Link
              href="/courses"
              onClick={closeMobileMenu}
              className={getLinkClass("/courses")}
            >
              Explore Courses
            </Link>

            {!loading &&
              (dashboard ? (
                <>
                  <Link
                    href={dashboard}
                    onClick={closeMobileMenu}
                    className={getLinkClass(dashboard)}
                  >
                    Dashboard
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-left text-red-600 transition hover:text-red-700"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={closeMobileMenu}
                    className={getLinkClass("/login")}
                  >
                    Sign In
                  </Link>

                  <Link
                    href="/register"
                    onClick={closeMobileMenu}
                    className="w-fit rounded-lg bg-indigo-600 px-5 py-2.5 text-white transition hover:bg-indigo-700"
                  >
                    Get Started
                  </Link>
                </>
              ))}
          </div>
        </div>
      )}
    </header>
  );
}
