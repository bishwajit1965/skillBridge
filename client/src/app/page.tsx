import { LucideCog, LucideGraduationCap } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex-1">
      {/* Navigation */}
      <header className="border-b border-gray-100 bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="lg:text-2xl text-lg font-extrabold text-indigo-600 flex item-center gap-x-2 uppercase tracking-[0.2rem]"
          >
            <LucideGraduationCap size={30} /> Skill Bridge
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium text-gray-600 md:flex">
            <Link href="/courses" className="hover:text-indigo-600">
              Explore Courses
            </Link>
            <Link href="/login" className="hover:text-indigo-600">
              Sign In
            </Link>
          </div>

          <Link
            href="/register"
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Get Started
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="bg-linear-to-br from-indigo-50 via-white to-blue-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:py-32">
          <div>
            <span className="mb-6 inline-block rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
              Your journey to new skills starts here
            </span>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Learn New Skills.
              <span className="block text-indigo-600">Build Your Future.</span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-gray-600">
              Discover practical courses, learn from expert instructors, and
              develop the skills you need to move forward in your career.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/courses"
                className="rounded-lg bg-indigo-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
              >
                Explore Courses →
              </Link>

              <Link
                href="/register"
                className="rounded-lg border border-gray-300 bg-white px-7 py-3.5 font-semibold text-gray-700 transition hover:border-indigo-600 hover:text-indigo-600"
              >
                Join SkillBridge
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="w-full max-w-md rounded-3xl border border-indigo-100 bg-white p-8 shadow-xl shadow-indigo-100/50">
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Learning made simple</p>
                  <h2 className="mt-1 text-xl font-bold text-gray-900">
                    Your Learning Hub
                  </h2>
                </div>
                <div className="rounded-xl bg-indigo-100 p-3 text-2xl">🎓</div>
              </div>

              <div className="space-y-5">
                {[
                  {
                    icon: "📚",
                    title: "Quality Courses",
                    desc: "Learn practical, valuable skills",
                  },
                  {
                    icon: "👨‍🏫",
                    title: "Expert Instructors",
                    desc: "Learn from experienced educators",
                  },
                  {
                    icon: "🚀",
                    title: "Career Growth",
                    desc: "Turn knowledge into opportunities",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center gap-4 rounded-xl bg-gray-50 p-4"
                  >
                    <span className="text-3xl">{item.icon}</span>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 rounded-xl bg-indigo-600 p-5 text-white">
                <p className="text-sm text-indigo-100">Start learning today</p>
                <p className="mt-1 text-xl font-bold">
                  Your future begins here.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center">
          <p className="font-semibold text-indigo-600">WHY SKILLBRIDGE?</p>
          <h2 className="mt-3 text-3xl font-bold text-gray-900">
            Everything You Need to Learn
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            A simple platform designed to connect learners with meaningful
            learning opportunities.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {[
            {
              icon: "📖",
              title: "Learn at Your Pace",
              description:
                "Explore courses and build your knowledge at a pace that works for you.",
            },
            {
              icon: "💡",
              title: "Practical Knowledge",
              description:
                "Develop useful skills through structured learning experiences.",
            },
            {
              icon: "🌟",
              title: "Expert Guidance",
              description:
                "Learn from instructors who share their knowledge and experience.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span className="text-4xl">{feature.icon}</span>
              <h3 className="mt-5 text-xl font-bold text-gray-900">
                {feature.title}
              </h3>
              <p className="mt-3 leading-7 text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="bg-indigo-600 px-6 py-16 text-center">
        <h2 className="text-3xl font-bold text-white">
          Ready to Start Your Learning Journey?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-indigo-100">
          Join SkillBridge and take the next step toward your goals.
        </p>
        <div className="lg:flex items-center justify-center gap-x-4">
          <Link
            href="/courses"
            className="mt-8 rounded-lg bg-white px-7 py-3.5 font-semibold text-indigo-700 transition hover:bg-indigo-50 flex items-center gap-x-2 tracking-[0.2rem] uppercase"
          >
            <LucideGraduationCap size={25} /> Browse Courses →
          </Link>

          <Link
            href="/dashboard/student"
            className="mt-8 rounded-lg bg-orange-500 px-7 py-3.5 font-semibold text-white transition hover:bg-indigo-500 hover:text-white flex items-center gap-x-2 tracking-[0.2rem] uppercase"
          >
            <LucideCog size={25} /> Dashboard →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-950 px-6 py-8 text-center text-sm text-gray-400">
        © 2026 SkillBridge. All rights reserved.
      </footer>
    </main>
  );
}
