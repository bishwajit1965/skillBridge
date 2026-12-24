import { Suspense } from "react";
import CourseDetailsClient from "./CourseDetailsClient";
export const instant = false;

async function CourseDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <CourseDetailsClient id={id} />;
}

export default function CourseDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<main className="p-10">Loading course...</main>}>
      <CourseDetailsContent params={params} />
    </Suspense>
  );
}
