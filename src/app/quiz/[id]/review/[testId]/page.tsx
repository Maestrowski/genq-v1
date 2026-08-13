"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, use } from "react";
import { ArrowLeftIcon } from "lucide-react";
import { Header } from "@/src/components/dashboard/Header";
import { ReviewOverview } from "@/src/components/quiz/review/ReviewOverview";
import { AIEvalReview } from "@/src/components/quiz/review/AIEvalReview";
import { QuestionReviewDetail } from "@/src/components/quiz/review/QuestionReviewDetail";
import { useUser } from "@/src/hooks/useUser";
import { createClient } from "@/src/lib/supabase/client";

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

    //Check if user is logged in
    const { isLoggedIn, userName } = useUser();

    const [displayTitle, setDisplayTitle] = useState<string | null>(null);
    const [questions, setQuestions] = useState<any[]>([]);
    const [userAnswers, setUserAnswers] = useState<Record<number, any>>({});
    const [correctQIds, setCorrectQIds] = useState<number[]>([]);
    const [incorrectQIds, setIncorrectQIds] = useState<number[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<"summary" | "question" | "ai_explain">("summary");
    const [selectedQId, setSelectedQId] = useState<number>(2);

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
            if (course) {
                setDisplayTitle(course.title);
            }
            //Fetch questions from the database
            const { data: dbQuestions } = await supabase
                .from("questions")
                .select("*")
                .eq("quiz_id", testId)
                .order("created_at", { ascending: true });

            const activeQuestions =
                dbQuestions && dbQuestions.length > 0
                    ? dbQuestions.map((q, idx) => {
                        const rawChoices = typeof q.choices === "string" ? JSON.parse(q.choices) : q.choices;
                        const formattedChoices = Array.isArray(rawChoices)
                            ? rawChoices.map((opt: any, cIdx: number) =>
                                typeof opt === "string"
                                    ? { id: opt, label: String.fromCharCode(65 + cIdx), text: opt }
                                    : opt
                            )
                            : null;
                        return {
                            id: idx + 1,
                            dbId: q.id,
                            type: q.type,
                            questionText: q.question_text,
                            choices: formattedChoices,
                            correctAnswer: q.correct_answer,
                            correctAnswers: q.correct_answer,
                            rankingItems: typeof q.ranking_items === "string" ? JSON.parse(q.ranking_items) : q.ranking_items,
                            explanation: q.explanation || "Based on uploaded course material.",
                        };
                    })
                    : [];
            setQuestions(activeQuestions);
            //Fetch submitted test results
            const { data: result } = await supabase
                .from("user_quiz_results")
                .select("score, total_questions, proficiency_score,user_answers,created_at")
                .eq("quiz_id", testId)
                .order("created_at", { ascending: false })
                .limit(1)
                .single();

            const quizResult: any = result;

            //Fetch previous attempt for confidence score comparison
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

            if (quizResult?.proficiency_score != null) {
                setNowProficiency(quizResult.proficiency_score);
            } else {
                setNowProficiency(0);
            }

            const savedAnswers = result?.user_answers || {};
            setUserAnswers(savedAnswers);
            const correctList: number[] = [];
            const incorrectList: number[] = [];
            let calculatedBasePts = 0;

            activeQuestions.forEach((q: any) => {
                const ans = savedAnswers[q.id];
                const targetAns = q.correctAnswer || q.correctAnswers;
                let isCorrect = false;
                if (q.type === "single" || q.type === "true_false") {
                    isCorrect = Array.isArray(targetAns)
                        ? targetAns.includes(ans)
                        : ans == targetAns;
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
                    const correctStr = Array.isArray(targetAns) ? targetAns[0] : String(targetAns || "");
                    isCorrect = (ans || "").trim().toUpperCase() === correctStr.trim().toUpperCase();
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

            const computedEarned = quizResult?.score != null ? quizResult.score : calculatedBasePts;
            const computedMax = quizResult?.total_questions != null ? quizResult.total_questions : (activeQuestions.length * 4);
            const computedProficiency = quizResult?.proficiency_score != null
                ? quizResult.proficiency_score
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

    const courseTitle = displayTitle;
    const activeQuestionsList = questions.length > 0 ? questions : [];
    const currentQ = activeQuestionsList.find((q) => q.id == selectedQId) || activeQuestionsList[0];

    if (loading) {
        return (
            <main className="min-h-screen bg-[#121212] px-4 pb-8 flex items-center justify-center">
                <div className="text-center text-sm text-[#EDD1B0]">
                    Loading assessment review...
                </div>
            </main>
        )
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
                        {courseTitle} Assessment Review
                    </h1>
                </div>
                {viewMode === "summary" && (
                    <ReviewOverview
                        correctQIds={correctQIds}
                        incorrectQIds={incorrectQIds}
                        totalQuestions={activeQuestionsList.length}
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
                        }} />
                )}
                {viewMode === "question" && (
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
                            if (selectedQId < activeQuestionsList.length) {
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
                        }} />
                )}
            </div>
        </main>
    );
}