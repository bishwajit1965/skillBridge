// Next.js (App Router)
"use client";

import { LucideEye, LucideHome } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

interface Course {
  _id: string;
  title: string;
  description: string;
  thumbnail?: string;
  category: string;
  level: string;
  language: string;
  price: number;
  duration: number;
  instructor: {
    _id: string;
    name: string;
  };
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch(`${API_URL}/courses`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load courses.");
        }

        setCourses(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10">
          <p className="font-semibold text-indigo-600 flex items-center justify-between">
            OUR COURSES{" "}
            <Link
              href="/"
              className="text-indigo-600 text-lg hover:underline flex items-center gap-x-2"
            >
              <LucideHome size={18} /> Home →
            </Link>
          </p>
          <h1 className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl ">
            Explore Courses{" "}
          </h1>
          <p className="mt-3 text-gray-600">
            Discover courses and develop skills for your future.
          </p>
        </div>

        {loading && (
          <p className="py-12 text-center text-gray-500">Loading courses...</p>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && courses.length === 0 && (
          <p className="rounded-xl bg-white p-10 text-center text-gray-500">
            No published courses available yet.
          </p>
        )}

        {!loading && !error && courses.length > 0 && (
          <>
            <p className="mb-6 text-sm text-gray-500">
              {courses.length} course(s) available
            </p>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <article
                  key={course._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative h-48 overflow-hidden bg-indigo-50">
                    {course.thumbnail ? (
                      <Image
                        src={course.thumbnail}
                        alt={course.title}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-300 hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-linear-to-br from-indigo-100 to-blue-100">
                        <span className="text-5xl">📚</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                        {course.category}
                      </span>
                      <span className="text-xs font-medium text-gray-500">
                        {course.level}
                      </span>
                    </div>

                    <h2 className="mt-5 text-xl font-bold text-gray-900">
                      {course.title}
                    </h2>

                    <p className="mt-3 flex-1 text-sm leading-6 text-gray-600">
                      {course.description}
                    </p>

                    <div className="mt-5 space-y-2 border-t border-gray-100 pt-4 text-sm text-gray-500">
                      <p>👨‍🏫 {course.instructor?.name || "Instructor"}</p>
                      <p>⏱️ {course.duration} hours</p>
                      <p>🌐 {course.language}</p>
                    </div>

                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-lg font-bold text-indigo-600">
                        {course.price === 0
                          ? "Free"
                          : `BDT ${course.price.toLocaleString()}`}
                      </span>

                      <Link
                        href={`/courses/${course._id}`}
                        className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 flex items-center gap-x-2"
                      >
                        <LucideEye size={20} /> View Course →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
