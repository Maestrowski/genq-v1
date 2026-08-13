"use client";

import { useState } from "react";
import { CpuChipIcon, HandThumbUpIcon, HandThumbDownIcon, MagnifyingGlassIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import { CheckCircleIcon, ExclamationTriangleIcon } from "@heroicons/react/24/solid";
import type { Question } from "@/src/types/assessment";

interface VerificationResult {
    isAccurate: boolean;
    verificationNote: string;
    sourceCitation: string;
    feedbackVerdict: string;
    userDeservesCredit: boolean;
    regradeReason?: string;
    alreadyRegraded?: boolean;
}

interface AIEvalReviewProps {
    question: Question;
    courseId: string;
    testId: string;
    onBackToQuestion: () => void;
    onBackToOverview: () => void;
    onRegradeSuccess?: (qId: number, pointsAwarded: number) => void;
}

export function AIEvalReview({ question, courseId, testId, onBackToQuestion, onBackToOverview, onRegradeSuccess }: AIEvalReviewProps) {
    const [feedbackState, setFeedbackState] = useState<"idle" | "loading" | "done">("idle");
    const [selectedRating, setSelectedRating] = useState<"thumbs_up" | "thumbs_down" | null>(null);
    const [verification, setVerification] = useState<VerificationResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const handleFeedback = async (rating: "thumbs_up" | "thumbs_down") => {
        setSelectedRating(rating);
        setFeedbackState("loading");
        setError(null);
        setVerification(null);
        try {
            const res = await fetch("/api/ai/verify-explanation", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    courseId,
                    testId,
                    questionId: question.dbId || null,
                    questionType: question.type,
                    questionText: question.questionText,
                    correctAnswer: question.correctAnswers || question.rankingItems,
                    correctAnswers: question.correctAnswers,
                    explanation: question.explanation || "",
                    rating,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Verification failed");
            }
            setVerification({
                ...data.verification,
                alreadyRegraded: data.alreadyRegraded,
            });
            setFeedbackState("done");
            if (data.scoreAdjusted && onRegradeSuccess) {
                onRegradeSuccess(question.id, data.pointsAwarded || 4);
            }
        } catch (err: any) {
            setError(err.message);
            setFeedbackState("idle");
        }
    };
    return (
        <div className="rounded-2xl border border-[#EDD1B0]/30 bg-[#121212] p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center gap-3 border-b border-neutral-800 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDD1B0]/20 text-[#EDD1B0]">
                    <CpuChipIcon className="h-[22px] w-[22px]" />
                </div>
                <div>
                    <h3 className="text-base font-bold text-[#F8F9FA]">AI Evaluation</h3>
                    <p className="text-xs text-neutral-400">
                        Explanation for Question {question.id}
                    </p>
                </div>
            </div>
            {/* AI Evaluation Text Box */}
            <div className="rounded-xl border border-neutral-800 bg-[#121212] p-5 leading-relaxed text-sm text-neutral-300 space-y-5">
                <div>
                    <h4 className="font-semibold text-[#EDD1B0] mb-1.5">
                        Answer Feedback and Explanation
                    </h4>
                    <p className="text-neutral-300">
                        {question.explanation || "According to the uploaded course materials, this topic is covered in your course notes."}
                    </p>
                </div>
            </div>
            {/* Feedback Action Bar */}
            <div className="rounded-xl border border-neutral-800 bg-[#0D0D0D] p-4">
                <p className="text-xs text-neutral-400 mb-3">Was this explanation helpful?</p>
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        disabled={feedbackState === "loading"}
                        onClick={() => handleFeedback("thumbs_up")}
                        className={`flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition ${selectedRating === "thumbs_up"
                            ? "bg-emerald-500/20 border border-emerald-500/50 text-emerald-300"
                            : "border border-neutral-700 bg-transparent text-neutral-300 hover:bg-neutral-800"
                            }`}>
                        <HandThumbUpIcon className="h-3.5 w-3.5" />
                        <span>Helpful</span>
                    </button>
                    <button
                        type="button"
                        disabled={feedbackState === "loading"}
                        onClick={() => handleFeedback("thumbs_down")}
                        className={`flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition ${selectedRating === "thumbs_down"
                            ? "bg-amber-500/20 border border-amber-500/50 text-amber-300"
                            : "border border-neutral-700 bg-transparent text-neutral-300 hover:bg-neutral-800"
                            }`}>
                        <HandThumbDownIcon className="h-3.5 w-3.5" />
                        <span>Report Inaccuracy</span>
                    </button>
                </div>
            </div>
            {/* Loading State */}
            {feedbackState === "loading" && (
                <div className="rounded-xl border border-[#EDD1B0]/20 bg-[#0D0D0D] p-5 flex items-center gap-3">
                    <ArrowPathIcon className="h-[18px] w-[18px] animate-spin text-[#EDD1B0]" />
                    <span className="text-sm text-neutral-400">Cross-referencing source notes...</span>
                </div>
            )}
            {/* Error State */}
            {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                    {error}
                </div>
            )}
            {/* Source Verification Audit Card */}
            {verification && feedbackState === "done" && (
                <div className={`rounded-xl border p-5 space-y-4 ${verification.isAccurate
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-amber-500/30 bg-amber-500/5"
                    }`}>
                    <div className="flex items-center gap-2">
                        <MagnifyingGlassIcon className="h-4 w-4 text-[#EDD1B0]" />
                        <h4 className="text-sm font-bold text-[#F8F9FA]">Source Verification Audit</h4>
                    </div>
                    {/* Feedback Verdict Badge */}
                    {verification.feedbackVerdict && (
                        <div className="rounded-lg bg-neutral-900 border border-neutral-800 p-3 text-xs">
                            <span className="font-semibold text-[#EDD1B0]">Verdict: </span>
                            <span className="text-neutral-200">{verification.feedbackVerdict}</span>
                        </div>
                    )}
                    {/* Already Regraded Failsafe Badge */}
                    {verification.alreadyRegraded && (
                        <div className="rounded-xl border border-neutral-700 bg-neutral-900 p-4 flex items-center gap-3">
                            <div className="h-2 w-2 rounded-full bg-neutral-400" />
                            <div>
                                <p className="text-xs font-bold text-neutral-300">Previously Regraded</p>
                                <p className="text-xs text-neutral-400">
                                    This question was already audited and credited. Points can only be adjusted once per question.
                                </p>
                            </div>
                        </div>
                    )}
                    {verification.userDeservesCredit && (
                        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex items-center gap-3">
                            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                            <div>
                                <p className="text-xs font-bold text-emerald-300">Score Auto-Adjusted</p>
                                <p className="text-xs text-neutral-300">
                                    {verification.regradeReason || "Your feedback was verified against source notes and credited."}
                                </p>
                            </div>
                        </div>
                    )}
                    {/* Status Badge */}
                    <div className="flex items-center gap-2">
                        {verification.isAccurate ? (
                            <>
                                <CheckCircleIcon className="h-4 w-4 text-emerald-400" />
                                <span className="text-xs font-semibold text-emerald-400">
                                    Verified Accurate
                                </span>
                            </>
                        ) : (
                            <>
                                <ExclamationTriangleIcon className="h-4 w-4 text-amber-400" />
                                <span className="text-xs font-semibold text-amber-400">
                                    Source Text Disparity Verified
                                </span>
                            </>
                        )}
                    </div>
                    {/* Source Citation */}
                    {verification.sourceCitation && (
                        <div>
                            <p className="text-xs font-semibold text-neutral-400 mb-1">Source Citation</p>
                            <blockquote className="border-l-2 border-[#EDD1B0]/40 pl-3 text-sm text-neutral-300 italic">
                                &ldquo;{verification.sourceCitation}&rdquo;
                            </blockquote>
                        </div>
                    )}
                    {/* Audit Note */}
                    {verification.verificationNote && (
                        <div>
                            <p className="text-xs font-semibold text-neutral-400 mb-1">Audit Note</p>
                            <p className="text-sm text-neutral-300 leading-relaxed">
                                {verification.verificationNote}
                            </p>
                        </div>
                    )}
                </div>
            )}
            <div className="flex items-center justify-between pt-4">
                <button
                    type="button"
                    onClick={onBackToQuestion}
                    className="rounded-full border border-neutral-700 bg-transparent px-6 py-2.5 text-xs font-semibold text-neutral-300 transition hover:bg-neutral-800">
                    Back to Question
                </button>
                <button
                    type="button"
                    onClick={onBackToOverview}
                    className="rounded-full bg-[#EDD1B0] px-6 py-2.5 text-xs font-semibold text-[#121212] transition hover:bg=[#E4C29C]">
                    Back to Overview
                </button>
            </div>
        </div>
    )
}