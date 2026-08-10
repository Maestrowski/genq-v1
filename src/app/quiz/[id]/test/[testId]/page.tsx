"use client";

import { useState, useEffect, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Header } from "@/src/components/dashboard/Header";
import { dummyQuestions } from "@/src/data/dummyQuiz";
import { SingleChoiceQuestion } from "@/src/components/quiz/assessment/SingleChoiceQuestion";
import { MultipleChoiceQuestion } from "@/src/components/quiz/assessment/MultipleChoiceQuestion";
import { FillBlankQuestion } from "@/src/components/quiz/assessment/FillBlankQuestion";
import { RankingQuestion } from "@/src/components/quiz/assessment/RankingQuestion";
import { QuizSummaryModal } from "@/src/components/quiz/assessment/QuizSummaryModal";
import type { QuizSummary } from "@/src/types/assessment";

interface TestPageProps {
    params: Promise<{
        id: string;
        testId: string;
    }>;
}

export default function TestPage({ params }: TestPageProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const resolvedParams = use(params);

    const [displayTitle, setDisplayTitle] = useState<string | null>(null);

    const courseId = resolvedParams.id;
    const testId = resolvedParams.testId;

    const isLoggedIn = searchParams?.get("loggedIn") === "true";
    const userName = searchParams?.get("user") || "user";

    const [currentIndex, setCurrentIndex] = useState(0);
    const [isRevealed, setIsRevealed] = useState(false);
    const [userAnswers, setUserAnswers] = useState<Record<number, any>>({});
    const [rankedItemsState, setRankedItemsState] = useState<Record<number, string[]>>({
        5: ["Gigabyte (GB)", "Kilobyte (kB)", "Terabyte (TB)", "Megabyte (MB)"],
    });

    const [summary, setSummary] = useState<QuizSummary | null>(null);

    const currentQuestion = dummyQuestions[currentIndex];
    const isLastQuestion = currentIndex === dummyQuestions.length - 1;

    //Load quiz data from local storage
    useEffect(() => {
        const saved = localStorage.getItem("gen_quiz");
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                const course = parsed.find(
                    (q: any) =>
                        q.id === courseId ||
                        q.title.toLowerCase().replace(/\s+/g, "-") === courseId
                );
                if (course) {
                    if (course.title) setDisplayTitle(course.title);
                }
            } catch (e) {
                console.error("Failed to parse saved quizzes", e);
            }
        }
    }, [courseId]);

    //Logic for marking a test as complete in the course page
    const testComplete = () => {
        const saved = localStorage.getItem("gen_quiz");
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                const updated = parsed.map((course: any) => {
                    if (
                        course.id === courseId ||
                        course.title.toLowerCase().replace(/\s+/g, "-") === courseId
                    ) {
                        const existing = course.tests || [];
                        const found = existing.some((t: any) =>
                            t.id === testId ||
                            t.title.toLowerCase().replace(/\s+/g, "") === testId.toLowerCase().replace(/\s+/g, ""));

                        let updatedTests;
                        if (found) {
                            updatedTests = existing.map((t: any) => {
                                if (
                                    t.id === testId ||
                                    t.title.toLowerCase().replace(/\s+/g, "") === testId.toLowerCase().replace(/\s+/g, "")
                                ) {
                                    return { ...t, isCompleted: true };
                                }
                                return t;
                            });
                        } else {
                            updatedTests = [
                                ...existing,
                                {
                                    id: testId,
                                    title: "Test 1",
                                    dateCreated: new Date().toLocaleDateString("en-GB"),
                                    isCompleted: true
                                },
                            ];
                        }
                        return { ...course, tests: updatedTests };
                    }
                    return course;
                });
                localStorage.setItem("gen_quiz", JSON.stringify(updated));
            } catch (e) {
                console.error("Failed to mark test as completed", e);
            }
        }
    };

    const handleNextClick = () => {
        if (!isRevealed) {
            setIsRevealed(true);
        } else {
            if (isLastQuestion) {
                let score = 0;
                dummyQuestions.forEach((q) => {
                    const ans = userAnswers[q.id];
                    const targetAns = q.correctAnswers || q.correctAnswers;
                    if (q.type == "single" || q.type === "true_false") {
                        if (Array.isArray(targetAns)) {
                            if (targetAns.includes(ans)) score++;
                        } else if (ans == targetAns) {
                            score++;
                        }
                    } else if (q.type === "multiple") {
                        const correctArr = Array.isArray(targetAns) ?
                            [...targetAns].sort().join(",") : String(targetAns || "");
                        const userArr = Array.isArray(ans)
                            ? [...ans].sort().join(",") : String(ans || "");
                        if (correctArr === userArr) score++;
                    } else if (q.type === "blank") {
                        const correctStr = Array.isArray(targetAns)
                            ? targetAns[0] : String(targetAns || "");
                        if ((ans || "").trim().toUpperCase() === correctStr.trim().toUpperCase()) score++;
                    } else if (q.type === "ranking") {
                        const currentRanks = rankedItemsState[q.id];
                        const correctRanks = q.rankingItems || [];
                        if (JSON.stringify(currentRanks) === JSON.stringify(correctRanks)) score++;
                    }
                });
                testComplete();
                setSummary({
                    totalQuestions: dummyQuestions.length,
                    correctAnswers: score,
                    totalPoints: score,
                    timeSpent: "1 min 30 sec",
                    proficiencyScore: 35,
                });
            } else {
                setIsRevealed(false);
                setCurrentIndex((prev) => prev + 1);
            }
        }
    };

    const courseTitle = displayTitle || courseId
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");



    return (
        <main className="min-h-screen bg-[#121212] px-4 pb-12">
            <div className="mx-auto max-w-4xl">
                <Header userName={userName} isLoggedIn={isLoggedIn} />
                <div className="mt-8 text-center">
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#F8F9FA]">
                        {courseTitle} Quiz
                    </h1>
                    <p className="mt-2 text-xs text-neutral-400">
                        {currentIndex + 1} / {dummyQuestions.length}
                    </p>
                </div>
                <div className="mt-8 rounded-2xl border border-[#EDD1B0]/30 bg-[#161616] p-6 sm:p-8 shadow-2xl">
                    <h3 className="text-sm font-semibold text-[#EDD1B0]">
                        Question {currentQuestion.id}
                    </h3>
                    <p className="mt-3 text-base sm:text-lg font-medium-text-[#F8F9FA] leading-relaxed">
                        {currentQuestion.questionText}
                    </p>
                    {currentQuestion.type === "single" && (
                        <SingleChoiceQuestion
                            question={currentQuestion}
                            selectedAnswer={userAnswers[currentQuestion.id] || ""}
                            onSelect={(ans) => setUserAnswers({ ...userAnswers, [currentQuestion.id]: ans })}
                            isRevealed={isRevealed} />
                    )}
                    {currentQuestion.type === "multiple" && (
                        <MultipleChoiceQuestion
                            question={currentQuestion}
                            selectedAnswer={userAnswers[currentQuestion.id] || []}
                            onToggle={(ansId) => {
                                const current = userAnswers[currentQuestion.id] || [];
                                const next = current.includes(ansId)
                                    ? current.filter((i: string) => i !== ansId) : [...current, ansId];
                                setUserAnswers({ ...userAnswers, [currentQuestion.id]: next });
                            }}
                            isRevealed={isRevealed} />
                    )}
                    {currentQuestion.type === "blank" && (
                        <FillBlankQuestion
                            question={currentQuestion}
                            userAnswer={userAnswers[currentQuestion.id] || ""}
                            onChange={(val) => setUserAnswers({ ...userAnswers, [currentQuestion.id]: val })}
                            onSubmit={handleNextClick}
                            isRevealed={isRevealed} />
                    )}
                    {currentQuestion.type === "true_false" && (
                        <SingleChoiceQuestion
                            question={currentQuestion}
                            selectedAnswer={userAnswers[currentQuestion.id] || ""}
                            onSelect={(ans) => setUserAnswers({ ...userAnswers, [currentQuestion.id]: ans })}
                            isRevealed={isRevealed} />
                    )}
                    {currentQuestion.type === "ranking" && (
                        <RankingQuestion
                            question={currentQuestion}
                            rankedItems={rankedItemsState[currentQuestion.id]}
                            onReorder={(newRanks) => setRankedItemsState({
                                ...rankedItemsState, [currentQuestion.id]: newRanks
                            })}
                            isRevealed={isRevealed} />
                    )}
                    <div className="mt-10 flex justify-end">
                        <button
                            type="button"
                            onClick={handleNextClick}
                            className="rounded-full bg-[#EDD1B0] px-8 py-2.5 text-sm font-semibold text-[#121212] transition hover:bg-[#E4C29C] hover:scale-[1.02]">
                            {!isRevealed ? "Check Answer" : isLastQuestion ? "Finish Quiz" : "Next Question"}
                        </button>
                    </div>
                </div>
                {summary && (
                    <QuizSummaryModal
                        summary={summary}
                        onRetake={() => {
                            setSummary(null);
                            setCurrentIndex(0);
                            setIsRevealed(false);
                            setUserAnswers({});
                        }}
                        onBackToCourse={() => router.push(`/quiz/${courseId}?loggedIn=${isLoggedIn}&user=${userName}`)} />
                )}
            </div>
        </main>
    );
}
