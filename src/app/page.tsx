"use client";

import type { Quiz } from "@/src/types/quiz";
import { Header } from "@/src/components/dashboard/Header";
import { QuizSection } from "@/src/components/dashboard/QuizSection";
import { useUser } from "@/src/hooks/useUser";
import { useCourses } from "@/src/hooks/useCourses";

//Cards for the quiz list in the dashboard

//Main page layout

export default function Dashboard() {
    const { isLoggedIn, userName } = useUser();
    const { myCourses, publicCourses, loading } = useCourses();

    const myQuizzes: Quiz[] = (myCourses || []).map((course) => {
        const parsedTags = course.tag
            ? course.tag.split(",").map((t) => t.trim()).filter(Boolean)
            : [];
        return {
            id: course.id,
            title: course.title,
            tag: course.tag || "",
            tags: parsedTags,
            confidenceScore: course.confidenceScore ?? null,
            lastUpdated: new Date(course.created_at).toLocaleDateString("en-GB"),
            uploadedBy: userName,
        };
    });
    const postedPublicQuizzes: Quiz[] = (publicCourses || []).map((course) => {
        const parsedTags = course.tag
            ? course.tag.split(",").map((t) => t.trim()).filter(Boolean)
            : [];
        return {
            id: course.id,
            title: course.title,
            tag: course.tag || "",
            tags: parsedTags,
            confidenceScore: course.confidenceScore ?? null,
            lastUpdated: new Date(course.created_at).toLocaleDateString("en-GB"),
            uploadedBy: course.creator_name || "Community",
        };
    });

    return (
        <main className="min-h-screen bg-[#121212] px-4">
            <div className="mx-auto max-w-5xl">
                <Header userName={userName} isLoggedIn={isLoggedIn} />
                {loading ? (
                    <div className="mt-12 text-center text-sm text-[#EDD1B0]">
                        Loading your courses from Supabase...
                    </div>
                ) : (
                    <QuizSection myQuizzes={myQuizzes} publicQuizzes={postedPublicQuizzes} />
                )}
            </div>
        </main>
    );
}