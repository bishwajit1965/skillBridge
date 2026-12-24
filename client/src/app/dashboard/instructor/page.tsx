"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  LucideLoader,
  LucideEdit,
  LucideHome,
} from "lucide-react";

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
};

type CourseForm = {
  title: string;
  description: string;
  category: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  language: string;
  thumbnail: string;
  price: string;
  duration: string;
};

const initialForm: CourseForm = {
  title: "",
  description: "",
  category: "",
  level: "BEGINNER",
  language: "English",
  thumbnail: "",
  price: "0",
  duration: "1",
};

export default function InstructorDashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CourseForm>(initialForm);

  const fetchCourses = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/courses/instructor/my-courses`, {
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

  const updateField = (field: keyof CourseForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  const startEditing = (course: Course) => {
    setForm({
      title: course.title,
      description: course.description,
      category: course.category,
      level: course.level,
      language: course.language,
      thumbnail: course.thumbnail || "",
      price: String(course.price),
      duration: String(course.duration),
    });

    setEditingId(course._id);
    setShowForm(true);
    setMessage("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      ...form,
      price: Number(form.price),
      duration: Number(form.duration),
      ...(form.thumbnail ? {} : { thumbnail: undefined }),
    };

    try {
      const url = editingId
        ? `${API_URL}/courses/${editingId}`
        : `${API_URL}/courses`;

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save course.");
      }

      setMessage(
        editingId
          ? "Course updated successfully."
          : "Course created successfully. It is currently a draft.",
      );

      resetForm();
      await fetchCourses();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (courseId: string) => {
    if (!window.confirm("Are you sure you want to delete this course?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/courses/${courseId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete course.");
      }

      setMessage("Course deleted successfully.");
      await fetchCourses();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  const publishedCount = courses.filter(
    (course) => course.status === "PUBLISHED",
  ).length;

  const draftCount = courses.filter(
    (course) => course.status === "DRAFT",
  ).length;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 lg:flex grid flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-indigo-600 tracking-[0.2rem]">
              SKILLBRIDGE INSTRUCTOR
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Instructor Dashboard
            </h1>
            <p className="mt-2 text-slate-600">
              Manage your courses and learning content.
            </p>
          </div>

          <div className="lg:flex grid gap-3">
            <Link
              href="/"
              className="text-indigo-600 text-lg hover:underline flex items-center gap-x-2"
            >
              <LucideHome size={18} /> Home →
            </Link>
            <button
              onClick={() => {
                setLoading(true);
                setError("");
                fetchCourses();
              }}
              className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium hover:bg-slate-100 cursor-pointer"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus size={18} />
              Create Course
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-300 bg-white p-5">
            <p className="text-sm text-slate-500">Total Courses</p>
            <p className="mt-2 text-3xl font-bold">{courses.length}</p>
          </div>

          <div className="rounded-xl border border-gray-300 bg-white p-5">
            <p className="text-sm text-slate-500">Published Courses</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {publishedCount}
            </p>
          </div>

          <div className="rounded-xl border border-gray-300 bg-white p-5">
            <p className="text-sm text-slate-500">Draft Courses</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">
              {draftCount}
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

        {/* Course Form */}
        {showForm && (
          <section className="mb-8 rounded-xl border border-gray-300 bg-white p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingId ? "Edit Course" : "Create New Course"}
              </h2>

              <button
                onClick={resetForm}
                aria-label="Close form"
                className="cursor-pointer hover:text-red-500"
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Course Title
                </label>
                <input
                  required
                  minLength={5}
                  maxLength={150}
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Enter course title"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Category
                </label>
                <input
                  required
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Web Development"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium">
                  Description
                </label>
                <textarea
                  required
                  minLength={20}
                  rows={4}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Describe your course..."
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Level</label>
                <select
                  value={form.level}
                  onChange={(e) => updateField("level", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3"
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Language
                </label>
                <input
                  required
                  value={form.language}
                  onChange={(e) => updateField("language", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Price (BDT)
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(e) => updateField("price", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Duration (hours)
                </label>
                <input
                  required
                  type="number"
                  min="1"
                  value={form.duration}
                  onChange={(e) => updateField("duration", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium">
                  Thumbnail URL (optional)
                </label>
                <input
                  type="url"
                  value={form.thumbnail}
                  onChange={(e) => updateField("thumbnail", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="flex gap-3 md:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer flex items-center gap-x-2"
                >
                  {saving ? (
                    <LucideLoader size={20} className="animate-spin" />
                  ) : (
                    <LucideEdit size={20} />
                  )}
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Course"
                      : "Create Course"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-gray-400 px-6 py-3 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Course List */}
        <section>
          <h2 className="mb-5 text-xl font-bold text-slate-900">My Courses</h2>

          {loading ? (
            <p className="rounded-xl bg-white p-8 text-center text-slate-500">
              Loading your courses...
            </p>
          ) : courses.length === 0 ? (
            <div className="rounded-xl border bg-white p-10 text-center">
              <BookOpen className="mx-auto mb-3 text-slate-400" size={40} />
              <h3 className="text-lg font-semibold">No courses yet</h3>
              <p className="mt-2 text-slate-500">
                Create your first course to get started.
              </p>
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

                    <div className="mt-4 flex justify-between text-sm text-slate-600">
                      <span>{course.level}</span>
                      <span>{course.duration} hours</span>
                    </div>

                    <p className="mt-3 text-lg font-bold text-slate-900">
                      {course.price === 0
                        ? "Free"
                        : `৳${course.price.toLocaleString("en-BD")}`}
                    </p>

                    <div className="mt-5 flex gap-3 border-t border-gray-300 pt-4">
                      <button
                        onClick={() => startEditing(course)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-slate-50 cursor-pointer"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(course._id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>

                    {course.status === "PUBLISHED" && (
                      <Link
                        href={`/courses/${course._id}`}
                        className="mt-3 block text-center text-sm font-medium text-indigo-600 hover:underline"
                      >
                        View public course
                      </Link>
                    )}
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
