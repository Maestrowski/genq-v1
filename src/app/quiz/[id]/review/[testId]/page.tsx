"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect, use } from "react";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { Header } from "@/src/components/dashboard/Header";
import { ReviewOverview } from "@/src/components/quiz/review/ReviewOverview";
import { AIEvalReview } from "@/src/components/quiz/review/AIEvalReview";
import { QuestionReviewDetail } from "@/src/components/quiz/review/QuestionReviewDetail";
import { useUser } from "@/src/hooks/useUser";
import { createClient } from "@/src/lib/supabase/client";
import type { Question } from "@/src/types/assessment";
interface ReviewPageProps {
    params: Promise<{
        id: string;
        testId: string;
    }>;
}
export default function AssessmentReviewPage({ params }: ReviewPageProps) {
    const router = useRouter();
    const supabase = createClient();
    const resolvedParams = use(params);
    const courseId = resolvedParams.id;
    const testId = resolvedParams.testId;
    const { isLoggedIn, userName } = useUser();
    const [displayTitle, setDisplayTitle] = useState<string>("Course");
    const [questions, setQuestions] = useState<Question[]>([]);
    const [userAnswers, setUserAnswers] = useState<Record<number, unknown>>({});
    const [correctQIds, setCorrectQIds] = useState<number[]>([]);
    const [incorrectQIds, setIncorrectQIds] = useState<number[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<"summary" | "question" | "ai_explain">("summary");
    const [selectedQId, setSelectedQId] = useState<number>(1);
    const [earnedPoints, setEarnedPoints] = useState<number>(0);
    const [maxPoints, setMaxPoints] = useState<number>(0);
    const [basePoints, setBasePoints] = useState<number>(0);
    const [bonusPoints, setBonusPoints] = useState<number>(0);
    const [prevProficiency, setPrevProficiency] = useState<number>(0);
    const [nowProficiency, setNowProficiency] = useState<number>(0);
    useEffect(() => {
        const fetchReviewData = async () => {
            setLoading(true);
            // Fetch course title
            const { data: course } = await supabase
                .from("courses")
                .select("title")
                .eq("id", courseId)
                .single();
            if (course?.title) {
                setDisplayTitle(course.title);
            }
            // Fetch questions from the database
            const { data: dbQuestions } = await supabase
                .from("questions")
                .select("*")
                .eq("quiz_id", testId)
                .order("created_at", { ascending: true });
            const formattedQuestions: Question[] = (dbQuestions || []).map((q, idx) => {
                const rawChoices = typeof q.choices === "string" ? JSON.parse(q.choices) : q.choices;
                const formattedChoices = Array.isArray(rawChoices)
                    ? rawChoices.map((opt, cIdx) =>
                        typeof opt === "string"
                            ? { id: opt, label: String.fromCharCode(65 + cIdx), text: opt }
                            : opt
                    )
                    : undefined;
                return {
                    id: idx + 1,
                    dbId: q.id,
                    type: q.type,
                    questionText: q.question_text,
                    choices: formattedChoices,
                    correctAnswers: q.correct_answer,
                    rankingItems: typeof q.ranking_items === "string" ? JSON.parse(q.ranking_items) : q.ranking_items,
                    explanation: q.explanation || "Based on uploaded course material.",
                };
            });
            setQuestions(formattedQuestions);

            // Fetch submitted test results
            const { data: dbResult } = await supabase
                .from("user_quiz_results")
                .select("score, total_questions, proficiency_score, user_answers, created_at")
                .eq("quiz_id", testId)
                .order("created_at", { ascending: false })
                .limit(1)
                .maybeSingle();

            let result = dbResult;
            if (!result && typeof window !== "undefined") {
                try {
                    const cached = sessionStorage.getItem(`quiz_review_${testId}`);
                    if (cached) {
                        result = JSON.parse(cached);
                    }
                } catch (e) { }
            }

            // Fetch previous attempt for confidence score comparison
            const { data: prevResult } = await supabase
                .from("user_quiz_results")
                .select("proficiency_score")
                .neq("quiz_id", testId)
                .order("created_at", { ascending: false })
                .limit(1)
                .single();
            if (prevResult?.proficiency_score != null) {
                setPrevProficiency(prevResult.proficiency_score);
            }
            const savedAnswers: Record<number, unknown> = result?.user_answers || {};
            setUserAnswers(savedAnswers);
            const correctList: number[] = [];
            const incorrectList: number[] = [];
            let calculatedBasePts = 0;
            formattedQuestions.forEach((q) => {
                const ans = savedAnswers[q.id];
                const targetAns = q.correctAnswers;
                console.log(`[GRADING DEBUG] Q${q.id} type=${q.type} | ans=`, ans, `| targetAns=`, targetAns, `| choices=`, q.choices?.length);
                let isCorrect = false;
                if (q.type === "single" || q.type === "true_false") {
                    const userStr = String(ans || "").trim().toLowerCase();
                    const targetStr = String(targetAns || "").trim().toLowerCase();
                    isCorrect = userStr === targetStr;
                    // Match label ("A", "Option A") to choice text
                    if (!isCorrect && q.choices && q.choices.length > 0) {
                        const matchedChoice = q.choices.find((c) =>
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
                    isCorrect = JSON.stringify(ans) === JSON.stringify(q.rankingItems);
                }
                if (isCorrect) {
                    correctList.push(q.id);
                    calculatedBasePts +=
                        q.type === "ranking" ? 10 :
                            q.type === "multiple" ? 8 :
                                q.type === "blank" ? 6 :
                                    q.type === "single" ? 4 :
                                        q.type === "true_false" ? 2 : 0;
                } else {
                    incorrectList.push(q.id);
                }
            });
            setCorrectQIds(correctList);
            setIncorrectQIds(incorrectList);
            const computedEarned = result?.score != null ? result.score : calculatedBasePts;
            const computedMax = result?.total_questions != null ? result.total_questions : (formattedQuestions.length * 4);
            const computedProficiency = result?.proficiency_score != null
                ? result.proficiency_score
                : (computedMax > 0 ? Math.round((computedEarned / computedMax) * 100) : 100);
            setEarnedPoints(computedEarned);
            setMaxPoints(computedMax);
            setNowProficiency(computedProficiency);
            setBasePoints(calculatedBasePts);
            setBonusPoints(Math.max(0, computedEarned - calculatedBasePts));
            setLoading(false);
        };
        if (courseId && testId) {
            fetchReviewData();
        }
    }, [courseId, testId]);
    const currentQ = questions.find((q) => q.id === selectedQId) || questions[0];
    if (loading) {
        return (
            <main className="min-h-screen bg-[#121212] px-4 pb-8 flex items-center justify-center">
                <div className="text-center text-sm text-[#EDD1B0]">
                    Loading assessment review...
                </div>
            </main>
        );
    }
    return (
        <main className="min-h-screen bg-[#121212] px-4 pb-8">
            <div className="mx-auto max-w-4xl">
                <Header userName={userName} isLoggedIn={isLoggedIn} />
                <div className="mt-3 mb-2">
                    <button
                        type="button"
                        onClick={() => router.push(`/quiz/${courseId}`)}
                        className="inline-flex items-center text-[#EDD1B0] hover:text-[#F8F9FA] transition-colors text-sm">
                        <ArrowLeftIcon className="h-4 w-4 mr-1.5" />
                        Back to Course
                    </button>
                </div>
                <div className="text-center my-6">
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#F8F9FA]">
                        {displayTitle} Assessment Review
                    </h1>
                </div>
                {viewMode === "summary" && (
                    <ReviewOverview
                        correctQIds={correctQIds}
                        incorrectQIds={incorrectQIds}
                        totalQuestions={questions.length}
                        basePoints={basePoints}
                        bonusPoints={bonusPoints}
                        earnedPoints={earnedPoints}
                        maxPoints={maxPoints}
                        overallScore={maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 100}
                        prevProficiency={prevProficiency}
                        nowProficiency={nowProficiency}
                        onSelectQuestion={(qid) => {
                            setSelectedQId(qid);
                            setViewMode("question");
                        }}
                    />
                )}
                {viewMode === "question" && currentQ && (
                    <QuestionReviewDetail
                        question={currentQ}
                        userAnswer={userAnswers[currentQ.id]}
                        onExplain={() => setViewMode("ai_explain")}
                        onPrevQuestion={() => {
                            if (selectedQId > 1) {
                                setSelectedQId((prev) => prev - 1);
                            }
                        }}
                        onNextQuestion={() => {
                            if (selectedQId < questions.length) {
                                setSelectedQId((prev) => prev + 1);
                            } else {
                                setViewMode("summary");
                            }
                        }}
                        onBackToOverview={() => setViewMode("summary")}
                    />
                )}
                {viewMode === "ai_explain" && currentQ && (
                    <AIEvalReview
                        question={currentQ}
                        courseId={courseId}
                        testId={testId}
                        onBackToQuestion={() => setViewMode("question")}
                        onBackToOverview={() => setViewMode("summary")}
                        onRegradeSuccess={(qId, pointsAwarded) => {
                            // Move question from incorrect list to correct list
                            setIncorrectQIds((prev) => prev.filter((id) => id !== qId));
                            setCorrectQIds((prev) => (prev.includes(qId) ? prev : [...prev, qId]));
                            // Update local score & proficiency
                            setEarnedPoints((prev) => {
                                const newEarned = prev + pointsAwarded;
                                if (maxPoints > 0) {
                                    setNowProficiency(Math.min(100, Math.round((newEarned / maxPoints) * 100)));
                                }
                                return newEarned;
                            });
                        }}
                    />
                )}
            </div>
        </main>
    );
}