"use client";

import type { QuizSummary } from "@/src/types/assessment";
interface QuizSummaryModalProps {
    summary: QuizSummary;
    onRetake: () => void;
    onViewReview?: () => void;
    onBackToCourse: () => void;
}

//When finishing the exam you see a short feedback panel, stating how many questions you got correct and your updated proficiency score.
export function QuizSummaryModal({
    summary,
    onRetake,
    onViewReview,
    onBackToCourse,
}: QuizSummaryModalProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
            <div className="w-full max-w-md rounded-2xl border border-[#EDD1B0]/40 bg-[#1A1A1A] p-8 text-center shadow-2xl">
                <h2 className="text-2xl font-bold text-[#F8F9FA] mb-6">
                    Test Complete
                </h2>
                <div className="space-y-2 text-sm text-neutral-300 mb-6">
                    <p className="flex justify-between border-b border-neutral-800 pb-2">
                        <span className="text-neutral-400">Total Questions:</span>
                        <span className="font-medium text-[#F8F9FA]">{summary.totalQuestions}</span>
                    </p>
                    <p className="flex justify-between border-b border-neutral-800 pb-2">
                        <span className="text-neutral-400">Correct Answers:</span>
                        <span className="font-semibold text-emerald-400">
                            {summary.correctAnswers} / {summary.totalQuestions}
                        </span>
                    </p>
                    <p className="flex justify-between pt-1">
                        <span className="text-neutral-400">Total Points Earned:</span>
                        <span className="font-bold text-[#EDD1B0]">+{summary.totalPoints} pts</span>
                    </p>
                </div>
                <div className="my-6 rounded-xl border border-[#EDD1B0]/30 bg-[#121212] p-4">
                    <p className="text-xs uppercase font-bold text-neutral-400 tracking-wider mb-1">
                        New Confidence Score
                    </p>
                    <p className="text-2xl font-bold text-[#EDD1B0]">
                        {summary.proficiencyScore}%
                    </p>
                </div>
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={onRetake}
                        className="w-full sm:w-auto flex-1 rounded-full border border-neutral-700 bg-transparent px-4 py-2.5 text-xs font-semibold text-[#F8F9FA] transition hover:bg-neutral-800">
                        Retake Quiz
                    </button>
                    {onViewReview && (
                        <button
                            type="button"
                            onClick={onViewReview}
                            className="w-full sm:w-auto flex-1 rounded-full bg-[#EDD1B0] px-4 py-2.5 text-xs font-semibold text-[#121212] transition hover:bg-[#E4C29C]">
                            See Feedback
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onBackToCourse}
                        className="w-full sm:w-auto flex-1 rounded-full border border-neutral-700 bg-transparent px-4 py-2.5 text-xs font-semibold text-neutral-400 transition hover:bg-neutral-800 hover:text-white">
                        Exit Quiz
                    </button>
                </div>
            </div>
        </div>
    );
}