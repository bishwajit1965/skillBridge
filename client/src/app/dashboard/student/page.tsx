"use client";

import { LucideGraduationCap, LucideHome } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface Enrollment {
  _id: string;
  status: string;
  course: {
    _id: string;
    title: string;
    category: string;
    level: string;
    price: number;
    duration: number;
  };
}

export default function StudentDashboardPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEnrollments = async () => {
    try {
      let response = await fetch(`${API_URL}/enrollments/my-enrollments`, {
        credentials: "include",
      });

      // If access token is expired, request a new one.
      if (response.status === 401) {
        const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });

        if (!refreshResponse.ok) {
          throw new Error("Session expired. Please log in again.");
        }

        // Retry the original request with the new access token.
        response = await fetch(`${API_URL}/enrollments/my-enrollments`, {
          credentials: "include",
        });
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load enrollments.");
      }

      setEnrollments(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(fetchEnrollments);
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-6xl space-y-2">
        <p className="text-sm font-semibold text-indigo-600 tracking-[0.2rem] uppercase">
          ALL YOUR ENROLLED COURSES
        </p>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center justify-between">
          Student Dashboard
          <Link
            href="/"
            className="text-indigo-600 text-lg hover:underline flex items-center gap-x-2"
          >
            <LucideHome size={18} /> Home →
          </Link>
        </h1>

        <p className="mt-2 text-gray-600">
          Welcome to your learning dashboard.
        </p>

        <div className="mt-10 rounded-2xl border border-gray-300 bg-white p-7">
          <h2 className="text-xl font-bold">My Enrollments</h2>

          {loading && <p className="mt-6">Loading enrollments...</p>}

          {error && <p className="mt-6 text-red-600">{error}</p>}

          {!loading && !error && enrollments.length === 0 && (
            <p className="mt-6 text-gray-500">
              You have not enrolled in any courses yet.
            </p>
          )}

          {!loading && !error && enrollments.length > 0 && (
            <div className="mt-6 space-y-4">
              {enrollments.map((enrollment) => (
                <article
                  key={enrollment._id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-gray-300 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-bold text-gray-900">
                      {enrollment.course.title}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {enrollment.course.category} · {enrollment.course.level}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      {enrollment.course.duration} hours
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
                      {enrollment.status.replaceAll("_", " ")}
                    </span>

                    <Link
                      href={`/courses/${enrollment.course._id}`}
                      className="font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      View Course
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <Link
          href="/courses"
          className="mt-8 font-semibold text-indigo-600 flex items-center gap-x-2"
        >
          <LucideGraduationCap size={30} /> Explore More Courses →
        </Link>
      </div>
    </main>
  );
}
