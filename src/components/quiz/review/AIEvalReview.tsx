"use client";

import { Bot } from "lucide-react";
import type { Question } from "@/src/types/assessment";

interface AIEvalReviewProps {
    question: Question;
    onBackToQuestion: () => void;
    onBackToOverview: () => void;
}

export function AIEvalReview({ question, onBackToQuestion, onBackToOverview }: AIEvalReviewProps) {
    return (
        <div className="rounded-2xl border border-[#EDD1B0]/30 bg-[#121212] p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center gap-3 border-b border-neutral-800 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDD1B0]/20 text-[#EDD1B0]">
                    <Bot size={22} />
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