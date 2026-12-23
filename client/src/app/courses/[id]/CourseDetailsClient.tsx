"use client";

import {
  LucideGraduationCap,
  LucideListCheck,
  LucideLoader,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface Course {
  _id: string;
  title: string;
  description: string;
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

export default function CourseDetailsClientPage({ id }: { id: string }) {
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enrolling, setEnrolling] = useState(false);
  const [enrollMessage, setEnrollMessage] = useState("");

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await fetch(`${API_URL}/courses/${id}`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load course.");
        }

        setCourse(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchCourse();
  }, [id]);
  const handleEnroll = async () => {
    setEnrolling(true);
    setEnrollMessage("");

    try {
      // Step 1: Create the enrollment
      const enrollmentResponse = await fetch(`${API_URL}/enrollments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          courseId: course?._id,
        }),
      });

      const enrollmentResult = await enrollmentResponse.json();

      if (!enrollmentResponse.ok || !enrollmentResult.success) {
        throw new Error(enrollmentResult.message || "Enrollment failed.");
      }

      // Step 2: Free course — enrollment is already complete
      if (course?.price === 0) {
        setEnrollMessage("Successfully enrolled in this course!");
        return;
      }

      // Step 3: Paid course — initiate SSLCommerz payment
      const enrollmentId = enrollmentResult.data._id;

      const paymentResponse = await fetch(`${API_URL}/payments/initiate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          enrollmentId,
        }),
      });

      const paymentResult = await paymentResponse.json();

      if (!paymentResponse.ok || !paymentResult.success) {
        throw new Error(paymentResult.message || "Unable to initiate payment.");
      }

      // Step 4: Redirect to the SSLCommerz payment page
      const paymentUrl = paymentResult.data.paymentUrl;

      if (!paymentUrl) {
        throw new Error("Payment URL was not returned by the server.");
      }

      window.location.href = paymentUrl;
    } catch (err) {
      setEnrollMessage(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setEnrolling(false);
    }
  };

  //   const handleEnroll = async () => {
  //     setEnrolling(true);
  //     setEnrollMessage("");

  //     try {
  //       const response = await fetch(`${API_URL}/enrollments`, {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         credentials: "include",
  //         body: JSON.stringify({
  //           courseId: course?._id,
  //         }),
  //       });

  //       const result = await response.json();

  //       if (!response.ok || !result.success) {
  //         throw new Error(result.message || "Enrollment failed.");
  //       }

  //       setEnrollMessage(
  //         course?.price === 0
  //           ? "Successfully enrolled in this course!"
  //           : "Enrollment created. Proceed to payment.",
  //       );
  //     } catch (err) {
  //       setEnrollMessage(
  //         err instanceof Error ? err.message : "Something went wrong.",
  //       );
  //     } finally {
  //       setEnrolling(false);
  //     }
  //   };

  if (loading) {
    return <p className="p-12 text-center">Loading course details...</p>;
  }

  if (error || !course) {
    return (
      <main className="p-12 text-center">
        <p className="text-red-600">{error || "Course not found."}</p>
        <Link href="/courses" className="mt-4 inline-block text-indigo-600">
          Back to Courses
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-300 bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="lg:text-2xl text-lg font-extrabold text-indigo-600 flex item-center gap-x-2 uppercase tracking-[0.2rem]"
          >
            <LucideGraduationCap size={30} /> Skill Bridge
          </Link>
          <Link
            href="/courses"
            className="text-sm font-medium text-gray-600 hover:text-indigo-600"
          >
            All Courses
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <span className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
            {course.category}
          </span>

          <h1 className="mt-6 text-4xl font-extrabold text-gray-900">
            {course.title}
          </h1>

          <p className="mt-6 text-lg leading-8 text-gray-600">
            {course.description}
          </p>

          <div className="mt-10 grid gap-5 rounded-2xl border border-gray-300 bg-white p-6 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Instructor</p>
              <p className="mt-1 font-semibold text-gray-900">
                {course.instructor?.name || "Instructor"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Difficulty</p>
              <p className="mt-1 font-semibold text-gray-900">{course.level}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Duration</p>
              <p className="mt-1 font-semibold text-gray-900">
                {course.duration} hours
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Language</p>
              <p className="mt-1 font-semibold text-gray-900">
                {course.language}
              </p>
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-gray-300 bg-white p-7 shadow-sm">
          <div className="flex h-40 items-center justify-center rounded-xl bg-linear-to-br from-indigo-100 to-blue-100">
            <span className="text-6xl">🎓</span>
          </div>

          <p className="mt-7 text-sm text-gray-500">Course price</p>
          <p className="mt-1 text-3xl font-extrabold text-indigo-600">
            {course.price === 0
              ? "Free"
              : `BDT ${course.price.toLocaleString()}`}
          </p>

          <button
            onClick={handleEnroll}
            disabled={enrolling}
            className="mt-7 w-full rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-x-2"
          >
            {enrolling ? (
              <LucideLoader size={20} className="animate-spin" />
            ) : (
              <LucideListCheck size={20} />
            )}
            {enrolling ? "Processing..." : "Enroll Now"}
          </button>

          {enrollMessage && (
            <p className="mt-4 text-center text-sm text-gray-700">
              {enrollMessage}
            </p>
          )}

          <p className="mt-4 text-center text-xs text-gray-500">
            Enrollment requires a student account.
          </p>
        </aside>
      </section>
    </main>
  );
}
