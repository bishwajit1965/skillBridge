"use client";

import { LucideGraduationCap, LucideLoader, LucideLogIn } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

      router.push("/courses");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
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
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-5 py-3 font-semibold cursor-pointer text-white hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-x-2"
          >
            {loading ? (
              <LucideLoader size={20} className="animate-spin" />
            ) : (
              <LucideLogIn size={20} />
            )}
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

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
