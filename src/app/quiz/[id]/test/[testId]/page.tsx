"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/src/components/dashboard/Header";
import { SingleChoiceQuestion } from "@/src/components/quiz/assessment/SingleChoiceQuestion";
import { MultipleChoiceQuestion } from "@/src/components/quiz/assessment/MultipleChoiceQuestion";
import { FillBlankQuestion } from "@/src/components/quiz/assessment/FillBlankQuestion";
import { RankingQuestion } from "@/src/components/quiz/assessment/RankingQuestion";
import { QuizSummaryModal } from "@/src/components/quiz/assessment/QuizSummaryModal";
import type { QuizSummary } from "@/src/types/assessment";
import { useUser } from "@/src/hooks/useUser";
import { createClient } from "@/src/lib/supabase/client";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

interface TestPageProps {
    params: Promise<{
        id: string;
        testId: string;
    }>;
}

const QUESTION_POINTS: Record<string, number> = {
    ranking: 10,
    multiple: 8,
    blank: 6,
    single: 4,
    true_false: 2,
};

function shuffleArray<T>(array: T[]): T[] {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.length > 1 && JSON.stringify(arr) === JSON.stringify(array)) {
        [arr[0], arr[1]] = [arr[1], arr[0]];
    }
    return arr;
}

export default function TestPage({ params }: TestPageProps) {
    const router = useRouter();
    const supabase = createClient();
    const resolvedParams = use(params);

    const [displayTitle, setDisplayTitle] = useState<string | null>(null);

    const courseId = resolvedParams.id;
    const testId = resolvedParams.testId;

    //Check if user is logged in
    const { isLoggedIn, userName } = useUser();

    const [questions, setQuestions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isRevealed, setIsRevealed] = useState(false);
    const [userAnswers, setUserAnswers] = useState<Record<number, any>>({});
    const [rankedItemsState, setRankedItemsState] = useState<Record<number, string[]>>({});

    const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
    const [timePerQuestion, setTimePerQuestion] = useState<Record<number, number>>({});
    const [reviewMode, setReviewMode] = useState<string>("Review after each question");
    const [revealedQIds, setRevealedQIds] = useState<number[]>([]);

    const [summary, setSummary] = useState<QuizSummary | null>(null);
    const [timerSeconds, setTimerSeconds] = useState<number | null>(null);


    //Load quiz data from local storage
    useEffect(() => {
        const fetchTestDetails = async () => {
            setLoading(true);

            //Fetch Course Title
            const { data: course } = await supabase
                .from("courses")
                .select("title")
                .eq("id", courseId)
                .single();

            if (course) {
                setDisplayTitle(course.title);
            }
            //Fetch Questions from Supabase
            const { data: dbQuestions } = await supabase
                .from("questions")
                .select("*")
                .eq("quiz_id", testId)
                .order("created_at", { ascending: true });

            const { data: quizData } = await supabase
                .from("quizzes")
                .select("settings")
                .eq("id", testId)
                .single();

            if (quizData?.settings) {
                if (quizData.settings.reviewMode) {
                    setReviewMode(quizData.settings.reviewMode);
                }
            }
            if (quizData?.settings?.timer && quizData.settings.timer != "Off") {
                const timerStr = quizData.settings.timer;
                const minutes = parseInt(timerStr);
                if (!isNaN(minutes) && minutes > 0) {
                    setTimerSeconds(minutes * 60)
                }
            }
            if (dbQuestions && dbQuestions.length > 0) {
                setQuestions(

                    dbQuestions.map((q, idx) => {
                        const rawChoices = typeof q.choices === "string" ? JSON.parse(q.choices) : q.choices;

                        let parsedCorrect = q.correct_answer;
                        if (typeof parsedCorrect === "string" && parsedCorrect.startsWith("[")) {
                            try {
                                parsedCorrect = JSON.parse(parsedCorrect);
                            } catch (e) {
                                console.error("Failed to parse correct answer")
                            }
                        }
                        const correctRanks = typeof q.ranking_items === "string" ? JSON.parse(q.ranking_items) : (q.ranking_items || []);
                        const formattedChoices = Array.isArray(rawChoices)
                            ? rawChoices.map((opt: any, cIdx: number) => {
                                if (typeof opt === "string") {
                                    return {
                                        id: opt,
                                        label: String.fromCharCode(65 + cIdx),
                                        text: opt,
                                    };
                                }
                                return opt;
                            })
                            : null;
                        return {
                            id: idx + 1,
                            dbId: q.id,
                            type: q.type,
                            questionText: q.question_text,
                            choices: formattedChoices,
                            correctAnswer: parsedCorrect,
                            correctAnswers: parsedCorrect,
                            rankingItems: correctRanks,
                            shuffledRankingItems: Array.isArray(correctRanks) ? shuffleArray(correctRanks) : [],
                            explanation: q.explanation || "Based on uploaded course material.",
                        };
                    })
                );
            }
            setLoading(false);
        };
        if (courseId && testId) {
            fetchTestDetails();
        }
    }, [courseId]);

    useEffect(() => {
        if (timerSeconds === null || timerSeconds <= 0) return;
        const interval = setInterval(() => {
            setTimerSeconds((prev) => {
                if (prev === null || prev <= 1) {
                    clearInterval(interval);
                    handleNextClick();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [timerSeconds])

    const activeQuestions = questions.length > 0 ? questions : [];
    const currentQuestion = activeQuestions[currentIndex];
    const isLastQuestion = currentIndex === activeQuestions.length - 1;

    //Logic for marking a test as complete in the course page
    const testComplete = async (earnedPoints: number, maxPoints: number, calculatedProficiency: number) => {
        const { data: { user } } = await supabase.auth.getUser();
        await supabase
            .from("quizzes")
            .update({ is_completed: true })
            .eq("id", testId);

        if (user) {
            await supabase.from("user_quiz_results").insert({
                user_id: user.id,
                quiz_id: testId,
                score: earnedPoints,
                total_questions: maxPoints,
                proficiency_score: calculatedProficiency,
                user_answers: userAnswers,
            });
        }
    };

    const handleNextClick = async () => {
        const isReviewInTheEnd = reviewMode === "Review in the end";
        if (isReviewInTheEnd ? isLastQuestion : (isRevealed && isLastQuestion)) {
            let totalEarnedPoints = 0;
            let baseMaxPoints = 0;
            let totalMaxPossiblePoints = 0;
            let correctCount = 0;
            let streak = 0;
            activeQuestions.forEach((q) => {
                baseMaxPoints += (QUESTION_POINTS[q.type] || 4);
                const basePoints = QUESTION_POINTS[q.type] || 4;
                totalMaxPossiblePoints += basePoints;
                const ans = userAnswers[q.id];
                const targetAns = q.correctAnswer || q.correctAnswers;
                let isCorrect = false;
                if (q.type === "single" || q.type === "true_false") {
                    const userStr = String(ans || "").trim().toLowerCase();
                    const targetStr = String(targetAns || "").trim().toLowerCase();
                    isCorrect = userStr === targetStr;
                    if (!isCorrect && q.choices && q.choices.length > 0) {
                        const matchedChoice = q.choices.find((c: any) =>
                            c.id?.trim().toLowerCase() === userStr ||
                            c.text?.trim().toLowerCase() === userStr ||
                            c.label?.trim().toLowerCase() === userStr
                        );
                        if (matchedChoice) {
                            const label = matchedChoice.label?.trim().toLowerCase();
                            const text = matchedChoice.text?.trim().toLowerCase();
                            isCorrect =
                                targetStr === label ||
                                targetStr === text ||
                                targetStr === `option ${label}` ||
                                targetStr.startsWith(`${label})`);
                        }
                    }
                } else if (q.type === "multiple") {
                    const targetList: string[] = Array.isArray(targetAns)
                        ? targetAns
                        : typeof targetAns === "string" && targetAns.startsWith("[")
                            ? JSON.parse(targetAns)
                            : [targetAns];
                    const correctArr = targetList
                        .map((t) => String(t).trim().toLowerCase())
                        .sort()
                        .join(",");
                    const userList = Array.isArray(ans) ? ans : [ans];
                    const userArr = userList
                        .map((a) => String(a).trim().toLowerCase())
                        .sort()
                        .join(",");
                    isCorrect = correctArr.length > 0 && correctArr === userArr;
                } else if (q.type === "blank") {
                    const correctStr = Array.isArray(targetAns) ? targetAns[0] : String(targetAns || "");
                    isCorrect = String(ans || "").trim().toUpperCase() === String(correctStr).trim().toUpperCase();
                } else if (q.type === "ranking") {
                    const currentRanks = userAnswers[q.id] || rankedItemsState[q.id] || q.shuffledRankingItems || [];
                    const correctRanks = q.rankingItems || [];
                    isCorrect = JSON.stringify(currentRanks) === JSON.stringify(correctRanks);
                }
                if (isCorrect) {
                    correctCount++;
                    streak++;
                    let questionPoints = basePoints;

                    //Speed bonus +1 point for answering in under 30 seconds
                    const secondsTaken = timePerQuestion[q.id] || 0;
                    if (secondsTaken > 0 && secondsTaken <= 30) {
                        questionPoints += 1;
                    }
                    // Streak bonus (+1 point for 3 or more consecutive correct answers)
                    if (streak >= 3) {
                        questionPoints += 1;
                    }
                    totalEarnedPoints += questionPoints;
                } else {
                    streak = 0; //Reset Streak
                }
            });

            const maxSpeedBonus = activeQuestions.length * 1;
            const maxStreakBonus = Math.max(0, activeQuestions.length - 2);

            totalMaxPossiblePoints = baseMaxPoints + maxSpeedBonus + maxStreakBonus;

            //Fetch past 4 completed tests from Supabase to compute 5-exam moving average
            const { data: { user } } = await supabase.auth.getUser();
            let pastExamResults: any[] = [];
            if (user) {
                const { data } = await supabase
                    .from("user_quiz_results")
                    .select("score, total_questions")
                    .eq("user_id", user.id)
                    .order("created_at", { ascending: false })
                    .limit(4);
                if (data) pastExamResults = data;
            }
            // Combine current exam results with past 4 exams
            const allExams = [
                { score: totalEarnedPoints, total_questions: totalMaxPossiblePoints },
                ...pastExamResults,
            ];

            //Get all the total subtopics for the course.
            const { data: courseRecord } = await supabase
                .from("courses")
                .select("taxonomy")
                .eq("id", courseId)
                .single();
            const courseTaxonomy: { topic: string; subtopics: string[] }[] = courseRecord?.taxonomy || [];
            const allCourseSubtopics = courseTaxonomy.flatMap((t) => t.subtopics);
            const totalSubtopicCount = allCourseSubtopics.length;
            //Count unique subtopics covered in this test's questions
            const testedSubtopics = new Set(
                activeQuestions.map((q) => q.subtopic || q.questionText.slice(0, 20)).filter(Boolean)
            );

            const sumScore = allExams.reduce((acc, curr) => acc + curr.score, 0);
            const sumMax = allExams.reduce((acc, curr) => acc + curr.total_questions, 0);
            const averagePoints = sumMax > 0 ? sumScore / sumMax : 0;
            const topicCoverageRatio = totalSubtopicCount > 0
                ? Math.min(1.0, Math.max(0.1, testedSubtopics.size / totalSubtopicCount))
                : 1.0;
            const finalProficiency = Math.min(100, Math.round(averagePoints * topicCoverageRatio * 100));
            await testComplete(totalEarnedPoints, totalMaxPossiblePoints, finalProficiency);

            if (typeof window !== "undefined") {
                sessionStorage.setItem(`quiz_review_${testId}`, JSON.stringify({
                    score: totalEarnedPoints,
                    total_questions: totalMaxPossiblePoints,
                    proficiency_score: finalProficiency,
                    user_answers: userAnswers,
                }));
            }

            setSummary({
                totalQuestions: activeQuestions.length,
                correctAnswers: correctCount,
                totalPoints: totalEarnedPoints,
                timeSpent: "0 min 0 sec",
                proficiencyScore: finalProficiency,
            });
        } else if (isReviewInTheEnd || isRevealed) {
            setIsRevealed(false);
            setCurrentIndex((prev) => prev + 1);
            setQuestionStartTime(Date.now());
        } else {
            const timeSpent = (Date.now() - questionStartTime) / 1000;
            setTimePerQuestion((prev) => ({ ...prev, [currentQuestion.id]: timeSpent }));
            setIsRevealed(true);
            setRevealedQIds((prev) => (prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]));
        }
    };

    const courseTitle = displayTitle || "Quiz";

    if (loading || !currentQuestion) {
        return (
            <main className="min-h-screen bg-[#121212] px-4 pb-12 flex items-center justify-center">
                <div className="text-center text-sm text-[#EDD1B0]">
                    Loading Test...
                </div>
            </main>
        )
    }

    const isAnswerRevealed = isRevealed || (reviewMode !== "Review in the end" && revealedQIds.includes(currentQuestion.id));

    return (
        <main className="min-h-screen bg-[#121212] px-4 pb-12">
            <div className="mx-auto max-w-4xl">
                <Header userName={userName} isLoggedIn={isLoggedIn} />
                <Link
                    href={`/quiz/${courseId}`}
                    className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-[#EDD1B0] transition-colors">
                    <ArrowLeftIcon className="h-4 w-4" />
                    <span>Exit Quiz</span>
                </Link>
                <div className="mt-8 text-center">
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#F8F9FA]">
                        {courseTitle} Quiz
                    </h1>
                    <p className="mt-2 text-xs text-neutral-400">
                        {currentIndex + 1} / {activeQuestions.length}
                    </p>
                </div>
                {timerSeconds !== null && (
                    <p className={`mt-1 text-sm font-mono font-semibold ${timerSeconds <= 60 ? "text-red-400 animate-pulse" : "text-[#EDD1B0]"
                        }`}>
                        {Math.floor(timerSeconds / 60)}:{String(timerSeconds % 60).padStart(2, "0")}
                    </p>
                )}
                <div className="mt-8 rounded-2xl border border-[#EDD1B0]/30 bg-[#161616] p-6 sm:p-8 shadow-2xl">
                    <h3 className="text-sm font-semibold text-[#EDD1B0]">
                        Question {currentQuestion.id}
                    </h3>
                    <p className="mt-3 text-base sm:text-lg font-medium text-[#F8F9FA] leading-relaxed">
                        {currentQuestion.questionText}
                    </p>
                    {(currentQuestion.type === "single" || currentQuestion.type === "true_false") && (
                        <SingleChoiceQuestion
                            question={currentQuestion}
                            selectedAnswer={userAnswers[currentQuestion.id] || ""}
                            onSelect={(ans) => setUserAnswers({ ...userAnswers, [currentQuestion.id]: ans })}
                            isRevealed={isAnswerRevealed} />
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
                            isRevealed={isAnswerRevealed} />
                    )}
                    {currentQuestion.type === "blank" && (
                        <FillBlankQuestion
                            question={currentQuestion}
                            userAnswer={userAnswers[currentQuestion.id] || ""}
                            onChange={(val) => setUserAnswers({ ...userAnswers, [currentQuestion.id]: val })}
                            onSubmit={handleNextClick}
                            isRevealed={isAnswerRevealed} />
                    )}
                    {currentQuestion.type === "ranking" && (
                        <RankingQuestion
                            question={currentQuestion}
                            rankedItems={rankedItemsState[currentQuestion.id] || currentQuestion.shuffledRankingItems || []}
                            onReorder={(newRanks) => {
                                setRankedItemsState({ ...rankedItemsState, [currentQuestion.id]: newRanks });
                                setUserAnswers({ ...userAnswers, [currentQuestion.id]: newRanks });
                            }}
                            isRevealed={isAnswerRevealed} />
                    )}
                    <div className="mt-10 flex items-center justify-between">
                        {currentIndex > 0 ? (
                            <button
                                type="button"
                                onClick={() => {
                                    setCurrentIndex((prev) => prev - 1);
                                    setIsRevealed(false);
                                    setQuestionStartTime(Date.now());
                                }}
                                className="rounded-full border border-neutral-700 bg-neutral-900/80 px-6 py-2.5 text-xs font-semibold text-neutral-300 transition hover:border-[#EDD1B0] hover:text-[#EDD1B0]"
                            >
                                Previous Question
                            </button>
                        ) : (
                            <div /> // Keeps 'Next Question' pushed to the far right on Question 1
                        )}
                        <button
                            type="button"
                            onClick={handleNextClick}
                            className="rounded-full bg-[#EDD1B0] px-8 py-2.5 text-sm font-semibold text-[#121212] transition hover:bg-[#E4C29C] hover:scale-[1.02]">
                            {reviewMode === "Review in the end"
                                ? (isLastQuestion ? "Finish Quiz" : "Next Question")
                                : (isAnswerRevealed ? (isLastQuestion ? "Finish Quiz" : "Next Question") : "Check Answer")
                            }
                        </button>
                    </div>
                </div>
                {summary && (
                    <QuizSummaryModal
                        summary={summary}
                        onRetake={() => {
                            setSummary(null);
                            setCurrentIndex(0);
                            setRevealedQIds([]);
                            setIsRevealed(false);
                            setUserAnswers({});
                            setQuestionStartTime(Date.now());
                        }}
                        onViewReview={() => router.push(`/quiz/${courseId}/review/${testId}`)}
                        onBackToCourse={() => router.push(`/quiz/${courseId}`)} />
                )}
            </div>
        </main>
    );
}
