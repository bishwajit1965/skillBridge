"use client";

import { LucideGraduationCap, LucideLoader, LucideLogIn } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const dashboardRoutes: Record<string, string> = {
  STUDENT: "/dashboard/student",
  INSTRUCTOR: "/dashboard/instructor",
  ADMIN: "/dashboard/admin",
};

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  // Display Google authentication errors
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("error") === "google_auth_failed") {
      window.history.replaceState({}, "", "/login");
      window.setTimeout(() => {
        setError("Google sign-in failed. Please try again.");
      }, 0);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Login failed.");
      }

      const user = result.data?.user ?? result.user;

      const dashboard = dashboardRoutes[user?.role];

      if (!dashboard) {
        throw new Error(
          "Unable to determine your dashboard. Invalid user role.",
        );
      }

      window.location.replace(dashboard);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    setGoogleLoading(true);
    window.location.href = "http://localhost:5000/api/v1/auth/google";
    // window.location.assign(new URL("/auth/google", API_URL).toString());
    setError("");

    // window.location.assign(`${API_URL}/auth/google`);
    // setGoogleLoading(true);
    // setError("");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6">
      <div className="w-full max-w-md rounded-2xl border border-gray-300 bg-white p-8 shadow-sm">
        <div className="border-b border-blue-100 pb-2 space-y-2">
          <Link
            href="/"
            className="lg:text-3xl text-xl text-blue-500 font-extrabold p-0 flex items-center gap-x-2 uppercase tracking-[0.2rem]"
          >
            Skill Bridge
          </Link>

          <p className="text-xs tracking-[0.2rem] text-sky-500 uppercase flex items-center gap-x-2">
            <LucideGraduationCap size={20} /> Your Learning Hub •{" "}
            <span className="font-bold text-blue-500">Sign In</span>
          </p>
        </div>

        <h1 className="mt-8 text-3xl font-bold text-gray-900">Welcome Back</h1>

        <p className="mt-2 text-gray-600">Sign in to continue learning.</p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
              placeholder="student@example.com"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
              placeholder="Enter your password"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full rounded-lg bg-indigo-600 px-5 py-3 font-semibold cursor-pointer text-white hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-x-2"
          >
            {loading ? (
              <LucideLoader size={20} className="animate-spin" />
            ) : (
              <LucideLogIn size={20} />
            )}
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200" />
          <span className="text-sm text-gray-500">OR</span>
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        {/* GOOGLE LOGIN BUTTON */}
        <a
          href={`${API_URL}/auth/google`}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white px-5 py-3.5 text-sm font-semibold text-gray-700 shadow-sm transition-all duration-200 hover:border-indigo-300 hover:bg-gray-50 hover:shadow-md active:scale-[0.98]"
        >
          {/* Google Logo */}
          <svg
            className="h-5 w-5"
            viewBox="0 0 48 48"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.62 5.91c4.44-4.1 7.14-10.15 7.14-17.56z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.6.28-3.14.78-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.83 2.26-8.28 2.26-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>

          <span>Continue with Google</span>
        </a>

        <p className="mt-6 text-center text-sm text-gray-600">
          Do not have an account?{" "}
          <Link href="/register" className="font-semibold text-indigo-600">
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}
