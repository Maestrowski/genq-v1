"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, use } from "react";
import { ArrowLeftIcon } from "lucide-react";
import { Header } from "@/src/components/dashboard/Header";
import { dummyQuestions } from "@/src/data/dummyQuiz";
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
                    ? dbQuestions.map((q, idx) => ({
                        id: idx + 1,
                        dbId: q.id,
                        type: q.type,
                        questionText: q.question_text,
                        choices: q.choices,
                        correctAnswer: q.correct_answer,
                        rankingItems: q.ranking_items,
                    }))
                    : dummyQuestions;
            setQuestions(activeQuestions);
            //Fetch submitted test results
            const { data: result } = await supabase
                .from("user_quiz_results")
                .select("user_answers")
                .eq("quiz_id", testId)
                .order("created_at", { ascending: false })
                .limit(1)
                .single();

            const savedAnswers = result?.user_answers || {};
            setUserAnswers(savedAnswers);
            const correctList: number[] = [];
            const incorrectList: number[] = [];

            activeQuestions.forEach((q: any) => {
                const ans = savedAnswers[q.id];
                const targetAns = q.correctAnswer || q.correctAnswers;
                let isCorrect = false;
                if (q.type === "single" || q.type === "true_false") {
                    isCorrect = Array.isArray(targetAns)
                        ? targetAns.includes(ans)
                        : ans == targetAns;
                } else if (q.type === "multiple") {
                    const correctArr = Array.isArray(targetAns)
                        ? [...targetAns].sort().join(",")
                        : String(targetAns || "");
                    const userArr = Array.isArray(ans)
                        ? [...ans].sort().join(",")
                        : String(ans || "");
                    isCorrect = correctArr === userArr;
                } else if (q.type === "blank") {
                    const correctStr = Array.isArray(targetAns) ? targetAns[0] : String(targetAns || "");
                    isCorrect = (ans || "").trim().toUpperCase() === correctStr.trim().toUpperCase();
                } else if (q.type === "ranking") {
                    isCorrect = JSON.stringify(ans) === JSON.stringify(q.rankingItems);
                }
                if (isCorrect) {
                    correctList.push(q.id);
                } else {
                    incorrectList.push(q.id);
                }
            });
            setCorrectQIds(correctList);
            setIncorrectQIds(incorrectList);
            setLoading(false);
        };
        if (courseId && testId) {
            fetchReviewData();
        }
    }, [courseId, testId]);

    const courseTitle = displayTitle;
    const activeQuestionsList = questions.length > 0 ? questions : dummyQuestions;
    const currentQ = dummyQuestions.find((q) => q.id == selectedQId) || dummyQuestions[0];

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
                        onBackToQuestion={() => setViewMode("question")}
                        onBackToOverview={() => setViewMode("summary")} />
                )}
            </div>
        </main>
    );
}