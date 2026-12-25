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

type PaymentTransaction = {
  _id: string;
  transactionId: string;
  amount: number;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED";
  createdAt: string;
  student?: {
    _id: string;
    name: string;
    email: string;
  };
  enrollment?: {
    course?: {
      _id: string;
      title: string;
    };
  };
};

type PaymentDashboardData = {
  statistics: {
    totalEnrolledStudents: number;
    totalEnrollments: number;
    totalPayments: number;
    totalPaidAmount: number;
  };
  payments: PaymentTransaction[];
};

export default function AdminDashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  // Payment data
  const [paymentDashboard, setPaymentDashboard] =
    useState<PaymentDashboardData | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(true);
  const [paymentError, setPaymentError] = useState("");

  // Search states
  const [paymentSearch, setPaymentSearch] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<
    "ALL" | PaymentTransaction["status"]
  >("ALL");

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

  const fetchPaymentDashboard = useCallback(async () => {
    try {
      setPaymentError("");

      const response = await fetch(`${API_URL}/payments/dashboard`, {
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load payment dashboard.");
      }

      setPaymentDashboard(result.data);
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setPaymentLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchCourses();
      void fetchPaymentDashboard();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchCourses, fetchPaymentDashboard]);

  const filteredPayments = (paymentDashboard?.payments ?? []).filter(
    (payment) => {
      const search = paymentSearch.trim().toLowerCase();

      const matchesSearch =
        !search ||
        payment.transactionId.toLowerCase().includes(search) ||
        (payment.student?.name ?? "").toLowerCase().includes(search) ||
        (payment.student?.email ?? "").toLowerCase().includes(search);

      const matchesStatus =
        paymentStatusFilter === "ALL" || payment.status === paymentStatusFilter;

      return matchesSearch && matchesStatus;
    },
  );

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
                setPaymentLoading(true);

                void fetchCourses();
                void fetchPaymentDashboard();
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

        {/* Enrollment and Payment Statistics */}
        <div className="mb-8">
          <h2 className="mb-5 text-xl font-bold text-slate-900">
            Enrollment & Payment Overview
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-gray-300 bg-white p-5">
              <p className="text-sm text-slate-500">Enrolled Students</p>

              <p className="mt-2 text-3xl font-bold text-indigo-600">
                {paymentLoading
                  ? "..."
                  : (paymentDashboard?.statistics.totalEnrolledStudents ?? 0)}
              </p>
            </div>

            <div className="rounded-xl border border-gray-300 bg-white p-5">
              <p className="text-sm text-slate-500">Total Enrollments</p>

              <p className="mt-2 text-3xl font-bold">
                {paymentLoading
                  ? "..."
                  : (paymentDashboard?.statistics.totalEnrollments ?? 0)}
              </p>
            </div>

            <div className="rounded-xl border border-gray-300 bg-white p-5">
              <p className="text-sm text-slate-500">Total Transactions</p>

              <p className="mt-2 text-3xl font-bold">
                {paymentLoading
                  ? "..."
                  : (paymentDashboard?.statistics.totalPayments ?? 0)}
              </p>
            </div>

            <div className="rounded-xl border border-gray-300 bg-white p-5">
              <p className="text-sm text-slate-500">
                Total Successful Payments
              </p>

              <p className="mt-2 text-3xl font-bold text-green-600">
                {paymentLoading
                  ? "..."
                  : `৳${(
                      paymentDashboard?.statistics.totalPaidAmount ?? 0
                    ).toLocaleString("en-BD")}`}
              </p>
            </div>
          </div>
        </div>

        {/* Search control */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            value={paymentSearch}
            onChange={(event) => setPaymentSearch(event.target.value)}
            placeholder="Search by student name, email or transaction ID..."
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
          />

          <select
            value={paymentStatusFilter}
            onChange={(event) =>
              setPaymentStatusFilter(
                event.target.value as "ALL" | PaymentTransaction["status"],
              )
            }
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="ALL">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="PAID">Paid</option>
            <option value="FAILED">Failed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {/* Payment Transactions */}
        <section className="mb-10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              Payment Transactions
            </h2>

            <span className="text-sm text-slate-500">
              {paymentDashboard?.payments.length ?? 0} records
            </span>
          </div>

          {paymentError && (
            <div className="mb-4 rounded-lg bg-red-50 p-4 text-red-700">
              {paymentError}
            </div>
          )}

          {paymentLoading ? (
            <div className="rounded-xl bg-white p-8 text-center text-slate-500">
              Loading payment transactions...
            </div>
          ) : filteredPayments?.length ? (
            <div className="overflow-x-auto rounded-xl border border-gray-300 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="p-4">Transaction ID</th>
                    <th className="p-4">Student</th>
                    <th className="p-4">Course</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPayments.map((payment) => (
                    <tr key={payment._id} className="border-t border-gray-300">
                      <td className="p-4 font-medium">
                        {payment.transactionId}
                      </td>

                      <td className="p-4">
                        <p className="font-medium">
                          {payment.student?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {payment.student?.email || "N/A"}
                        </p>
                      </td>

                      <td className="p-4">
                        {payment.enrollment?.course?.title || "N/A"}
                      </td>

                      <td className="p-4 font-semibold">
                        ৳{payment.amount.toLocaleString("en-BD")}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            payment.status === "PAID"
                              ? "bg-green-100 text-green-700"
                              : payment.status === "PENDING"
                                ? "bg-amber-100 text-amber-700"
                                : payment.status === "FAILED"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {payment.status}
                        </span>
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        {new Date(payment.createdAt).toLocaleDateString(
                          "en-BD",
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border bg-white p-8 text-center text-slate-500">
              No payment transactions found.
            </div>
          )}
        </section>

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
