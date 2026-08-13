"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/src/components/dashboard/Header";
import { dummyQuestions } from "@/src/data/dummyQuiz";
import { SingleChoiceQuestion } from "@/src/components/quiz/assessment/SingleChoiceQuestion";
import { MultipleChoiceQuestion } from "@/src/components/quiz/assessment/MultipleChoiceQuestion";
import { FillBlankQuestion } from "@/src/components/quiz/assessment/FillBlankQuestion";
import { RankingQuestion } from "@/src/components/quiz/assessment/RankingQuestion";
import { QuizSummaryModal } from "@/src/components/quiz/assessment/QuizSummaryModal";
import type { QuizSummary } from "@/src/types/assessment";
import { useUser } from "@/src/hooks/useUser";
import { createClient } from "@/src/lib/supabase/client";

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
    const [rankedItemsState, setRankedItemsState] = useState<Record<number, string[]>>({
        5: ["Gigabyte (GB)", "Kilobyte (kB)", "Terabyte (TB)", "Megabyte (MB)"],
    });

    const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
    const [timePerQuestion, setTimePerQuestion] = useState<Record<number, number>>({});
    const [reviewMode, setReviewMode] = useState<string>("Review after each question");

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
            } else {
                setQuestions(dummyQuestions);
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
    }, [timerSeconds !== null])

    const activeQuestions = questions.length > 0 ? questions : dummyQuestions;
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
                if (q.type == "single" || q.type === "true_false") {
                    const userStr = String(ans || "").trim().toLowerCase();
                    const targetStr = String(targetAns || "").trim().toLowerCase();
                    isCorrect = Array.isArray(targetAns)
                        ? targetAns.map(t => String(t).trim().toLowerCase()).includes(userStr)
                        : userStr == targetStr;
                } else if (q.type === "multiple") {
                    let targetList = Array.isArray(targetAns)
                        ? targetAns
                        : typeof targetAns === "string" && targetAns.startsWith("[")
                            ? JSON.parse(targetAns)
                            : [targetAns];
                    const correctArr = (Array.isArray(targetList)
                        ? targetList : [targetList])
                        .map(t => String(t).trim().toLowerCase())
                        .sort()
                        .join(",");
                    const userArr = (Array.isArray(ans)
                        ? ans : [ans])
                        .map(a => String(a).trim().toLowerCase())
                        .sort()
                        .join(",");
                    isCorrect = correctArr === userArr && correctArr.length > 0;
                } else if (q.type === "blank") {
                    const correctStr = Array.isArray(targetAns)
                        ? targetAns[0] : String(targetAns || "");
                    isCorrect = (ans || "").trim().toUpperCase() === correctStr.trim().toUpperCase();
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
            const sumScore = allExams.reduce((acc, curr) => acc + curr.score, 0);
            const sumMax = allExams.reduce((acc, curr) => acc + curr.total_questions, 0);
            const averagePoints = sumMax > 0 ? sumScore / sumMax : 0;
            const topicCoverageRatio = 1.0;
            const finalProficiency = Math.min(100, Math.round(averagePoints * topicCoverageRatio * 100));
            await testComplete(totalEarnedPoints, totalMaxPossiblePoints, finalProficiency);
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

    return (
        <main className="min-h-screen bg-[#121212] px-4 pb-12">
            <div className="mx-auto max-w-4xl">
                <Header userName={userName} isLoggedIn={isLoggedIn} />
                <div className="mt-8 text-center">
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#F8F9FA]">
                        {courseTitle} Quiz
                    </h1>
                    <p className="mt-2 text-xs text-neutral-400">
                        {currentIndex + 1} / {activeQuestions.length}
                    </p>
                </div>
                {timerSeconds !== null && (
                    <p className={`mt-1 text-sm font-mono font-semibold ${timerSeconds <= 60 ? "text-red-400 animate-pulse" : "text[#EDD1B0]"
                        }`}>
                        {Math.floor(timerSeconds / 60)}:{String(timerSeconds % 60).padStart(2, "0")}
                    </p>
                )}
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
                            rankedItems={rankedItemsState[currentQuestion.id] || currentQuestion.shuffledRankingItems || []}
                            onReorder={(newRanks) => {
                                setRankedItemsState({ ...rankedItemsState, [currentQuestion.id]: newRanks });
                                setUserAnswers({ ...userAnswers, [currentQuestion.id]: newRanks });
                            }}
                            isRevealed={isRevealed} />
                    )}
                    <div className="mt-10 flex justify-end">
                        <button
                            type="button"
                            onClick={handleNextClick}
                            className="rounded-full bg-[#EDD1B0] px-8 py-2.5 text-sm font-semibold text-[#121212] transition hover:bg-[#E4C29C] hover:scale-[1.02]">
                            {reviewMode === "Review in the end"
                                ? (isLastQuestion ? "Finish Quiz" : "Next Question")
                                : (!isRevealed ? "Check Answer" : isLastQuestion ? "Finish Quiz " : "Next Question")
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
                            setIsRevealed(false);
                            setUserAnswers({});
                            setQuestionStartTime(Date.now());
                        }}
                        onBackToCourse={() => router.push(`/quiz/${courseId}`)} />
                )}
            </div>
        </main>
    );
}
