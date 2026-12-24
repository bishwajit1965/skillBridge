"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  BookOpen,
  RefreshCw,
  ShieldCheck,
  Archive,
  Eye,
  LoaderCircle,
  LucideHome,
} from "lucide-react";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

type Course = {
  _id: string;
  title: string;
  description: string;
  category: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  language: string;
  thumbnail?: string;
  price: number;
  duration: number;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  instructor?: {
    _id: string;
    name: string;
    email: string;
  };
};

export default function AdminDashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchCourses = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/courses/admin/all`, {
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load courses.");
      }

      setCourses(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchCourses();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchCourses]);

  const updateCourseStatus = async (
    courseId: string,
    status: Course["status"],
  ) => {
    setUpdatingId(courseId);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/courses/admin/${courseId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ status }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update course status.");
      }

      setMessage(`"${result.data.title}" is now ${status}.`);
      await fetchCourses();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setUpdatingId(null);
    }
  };

  const publishedCount = courses.filter(
    (course) => course.status === "PUBLISHED",
  ).length;

  const draftCount = courses.filter(
    (course) => course.status === "DRAFT",
  ).length;

  const archivedCount = courses.filter(
    (course) => course.status === "ARCHIVED",
  ).length;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-7xl">
            <p className="text-sm font-semibold text-indigo-600  flex items-center justify-between lg:w-full tracking-[0.2rem]">
              SKILLBRIDGE ADMINISTRATION{" "}
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-slate-600">
              Monitor courses and manage publication status.
            </p>
          </div>
          <div className="flex items-center gap-x-2">
            <Link
              href="/"
              className="text-indigo-600 text-lg hover:underline flex items-center gap-x-2"
            >
              <LucideHome size={18} /> Home →
            </Link>
            <button
              onClick={() => {
                setLoading(true);
                void fetchCourses();
              }}
              className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium hover:bg-slate-100"
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-300 bg-white p-5">
            <p className="text-sm text-slate-500">Total Courses</p>
            <p className="mt-2 text-3xl font-bold">{courses.length}</p>
          </div>

          <div className="rounded-xl border border-gray-300 bg-white p-5">
            <p className="text-sm text-slate-500">Published</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {publishedCount}
            </p>
          </div>

          <div className="rounded-xl border border-gray-300 bg-white p-5">
            <p className="text-sm text-slate-500">Drafts</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">
              {draftCount}
            </p>
          </div>

          <div className="rounded-xl border border-gray-300 bg-white p-5">
            <p className="text-sm text-slate-500">Archived</p>
            <p className="mt-2 text-3xl font-bold text-slate-600">
              {archivedCount}
            </p>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
            {message}
          </div>
        )}

        {/* Course List */}
        <section>
          <div className="mb-5 flex items-center gap-2">
            <ShieldCheck className="text-indigo-600" size={23} />
            <h2 className="text-xl font-bold text-slate-900">
              Course Management
            </h2>
          </div>

          {loading ? (
            <p className="rounded-xl bg-white p-8 text-center text-slate-500">
              Loading courses...
            </p>
          ) : courses.length === 0 ? (
            <div className="rounded-xl border bg-white p-10 text-center">
              <BookOpen className="mx-auto mb-3 text-slate-400" size={40} />
              <h3 className="text-lg font-semibold">No courses found</h3>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <article
                  key={course._id}
                  className="overflow-hidden rounded-xl border border-gray-300 bg-white shadow-lg"
                >
                  {course.thumbnail ? (
                    <div className="relative h-44 w-full">
                      <Image
                        src={course.thumbnail}
                        alt={course.title}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-44 items-center justify-center bg-slate-100">
                      <BookOpen size={40} className="text-slate-400" />
                    </div>
                  )}

                  <div className="p-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-indigo-600">
                        {course.category}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          course.status === "PUBLISHED"
                            ? "bg-green-100 text-green-700"
                            : course.status === "DRAFT"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {course.status}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold">{course.title}</h3>

                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                      {course.description}
                    </p>

                    <div className="mt-4 space-y-1 text-sm text-slate-600">
                      <p>
                        {course.level} · {course.duration} hours
                      </p>
                      <p>Instructor: {course.instructor?.name || "Unknown"}</p>
                      <p>
                        {course.price === 0
                          ? "Free"
                          : `৳${course.price.toLocaleString("en-BD")}`}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-gray-300 pt-4">
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Change course status
                      </label>

                      <select
                        value={course.status}
                        disabled={updatingId === course._id}
                        onChange={(event) =>
                          updateCourseStatus(
                            course._id,
                            event.target.value as Course["status"],
                          )
                        }
                        className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm disabled:opacity-50"
                      >
                        <option value="DRAFT">Draft</option>
                        <option value="PUBLISHED">Published</option>
                        <option value="ARCHIVED">Archived</option>
                      </select>

                      {updatingId === course._id && (
                        <p className="mt-2 flex items-center gap-2 text-sm text-indigo-600">
                          <LoaderCircle size={15} className="animate-spin" />
                          Updating...
                        </p>
                      )}

                      {course.status === "PUBLISHED" && (
                        <a
                          href={`/courses/${course._id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 flex items-center justify-center gap-2 text-sm font-medium text-indigo-600 hover:underline"
                        >
                          <Eye size={16} />
                          View public course
                        </a>
                      )}

                      {course.status === "ARCHIVED" && (
                        <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                          <Archive size={15} />
                          This course is archived.
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
