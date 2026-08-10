"use-client";

import type { QuizSummary } from "@/src/types/assessment";

interface QuizSummaryModalProps {
    summary: QuizSummary;
    onRetake: () => void;
    onBackToCourse: () => void;
}

export function QuizSummaryModal({ summary, onRetake, onBackToCourse }: QuizSummaryModalProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
            <div className="w-full max-w-md rounded-2xl border border-[#EDD1B0]/40 bg-[#1A1A1A] p-8 text-center shadow-2xl">
                <h2 className="text-2xl font-bold text-[#F8F9FA] mb-6">
                    Test Complete
                </h2>
                <div className="space-y-2 text-sm text-neutral-300 mb-8">
                    <p>{summary.totalQuestions} questions</p>
                    <p>{summary.correctAnswers} correct</p>
                    <p>Total points: {summary.correctAnswers}/{summary.totalQuestions}</p>
                </div>
                <div className="my-6 rounded-xl border border-[#EDD1B0]/30 bg-[#121212] p-5">
                    <p className="text-xl font-bold text-[#EDD1B0]">
                        New Proficiency Score: {summary.proficiencyScore}%
                    </p>
                </div>
                <div className="mt-8 flex items-center justify-center gap-4">
                    <button
                        type="button"
                        onClick={onRetake}
                        className="rounded-full border border-[#EDD1B0] bg-transparent px-6 py-2.5 text-xs font-semibold text-[#F8F9FA] transition hover:bg-[#EDD1B0]/20">
                        Retake Quiz
                    </button>
                    <button
                        type="button"
                        onClick={onBackToCourse}
                        className="rounded-full bg-[#EDD1B0] px-6 py-2.5 text-xs font-semibold text-[#121212] transition hover:bg-[#EDD1B0]/80">
                        Exit Quiz
                    </button>
                </div>
            </div>
        </div>
    );
}