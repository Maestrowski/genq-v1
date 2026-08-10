"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, use } from "react";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/src/components/dashboard/Header";
import { dummyQuestions } from "@/src/data/dummyQuiz";
import { ReviewOverview } from "@/src/components/quiz/review/ReviewOverview";
import { AIEvalReview } from "@/src/components/quiz/review/AIEvalReview";
import { QuestionReviewDetail } from "@/src/components/quiz/review/QuestionReviewDetail";

interface ReviewPageProps {
    params: Promise<{
        id: string;
        testId: string;
    }>;
}

const dummyUserAnswers: Record<number, any> = {
    1: "B",
    2: ["A", "C"],
    3: "HTTPS",
    4: "True",
    5: ["Terabyte (TB)", "Megabyte (MB)", "Gigabyte (GB)", "Kilobyte (kB)"],
};

export default function AssessmentReviewPage({ params }: ReviewPageProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const resolvedParams = use(params);

    const courseId = resolvedParams.id;
    const testId = resolvedParams.testId;

    const isLoggedIn = searchParams?.get("loggedIn") === "true";
    const userName = searchParams?.get("user") || "user";

    const [displayTitle, setDisplayTitle] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<"summary" | "question" | "ai_explain">("summary");
    const [selectedQId, setSelectedQId] = useState<number>(2);

    useEffect(() => {
        const saved = localStorage.getItem("gen_quiz");
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                const course = parsed.find(
                    (q: any) => q.id === courseId || q.title.toLowerCase().replace(/\s+/g, "-") === courseId
                );
                if (course && course.title) setDisplayTitle(course.title);
            } catch (e) {
                console.error("Failed to load title", e);
            }
        }
    }, [courseId]);

    const courseTitle = displayTitle || courseId
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");

    const currentQ = dummyQuestions.find((q) => q.id == selectedQId) || dummyQuestions[0];

    return (
        <main className="min-h-screen bg-[#121212] px-4 pb-8">
            <div className="mx-auto max-w-4xl">
                <Header userName={userName} isLoggedIn={isLoggedIn} />
                <div className="mt-3 mb-2">
                    <button
                        type="button"
                        onClick={() => router.push(`/quiz/${courseId}?loggedIn=${isLoggedIn}&user=${userName}`)}
                        className="inline-flex items-center text-[#EDD1B0] hover:text-[#F8F9FA] transition-colors text-sm">
                        <ArrowLeft size={18}
                            className="mr-1.5" />
                        Back to Course
                    </button>
                </div>
                <div className="text-center my-6">
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#F8F9FA]">
                        {courseTitle} Assessment Review
                    </h1>
                </div>
                {viewMode === "summary" && (
                    <ReviewOverview
                        correctQIds={[1, 3, 4]}
                        incorrectQIds={[2, 5]}
                        onSelectQuestion={(qid) => {
                            setSelectedQId(qid);
                            setViewMode("question");
                        }} />
                )}
                {viewMode === "question" && (
                    <QuestionReviewDetail
                        question={currentQ}
                        userAnswer={dummyUserAnswers[currentQ.id]}
                        onExplain={() => setViewMode("ai_explain")}
                        onPrevQuestion={() => {
                            if (selectedQId > 1) {
                                setSelectedQId((prev) => prev - 1);
                            }
                        }}
                        onNextQuestion={() => {
                            if (selectedQId < dummyQuestions.length) {
                                setSelectedQId((prev) => prev + 1);
                            } else {
                                setViewMode("summary");
                            }
                        }}
                        onBackToOverview={() => setViewMode("summary")} />
                )}
                {viewMode === "ai_explain" && (
                    <AIEvalReview
                        question={currentQ}
                        onBackToQuestion={() => setViewMode("question")}
                        onBackToOverview={() => setViewMode("summary")} />
                )}
            </div>
        </main>
    );
}