"use client";

import { ChevronRightIcon } from "@heroicons/react/24/outline";

interface ReviewOverviewProps {
    correctQIds: number[];
    incorrectQIds: number[];
    totalQuestions: number;
    basePoints: number;
    bonusPoints: number;
    earnedPoints: number;
    maxPoints: number;
    overallScore: number;
    prevProficiency: number;
    nowProficiency: number;
    onSelectQuestion: (qId: number) => void;
}

// When you finish the test, this is the review menu page showing the assessment performance.
export function ReviewOverview({ correctQIds, incorrectQIds, totalQuestions, basePoints, bonusPoints, earnedPoints, maxPoints, overallScore, prevProficiency, nowProficiency, onSelectQuestion }: ReviewOverviewProps) {
    return (
        <div className="rounded-2xl border border-[#EDD1B0]/30 bg-[#161616] p-6 sm:p-8 shadow-2xl space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <p className="text-xl font-bold text-[#EDD1B0]">
                        {correctQIds.length}/{totalQuestions} correct answers
                    </p>
                    <p className="text-sm text-neutral-300">
                        Overall score: <span className="font-semibold text-emerald-400">{overallScore}%</span>
                    </p>
                </div>
                <div className="mt-4 pt-3 border-t border-neutral-800 space-y-1.5 text-xs text-neutral-400">
                    <div className="flex justify-between">
                        <span>Answer Points:</span>
                        <span className="text-neutral-300">+{basePoints} pts</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Speed & Streak Bonuses:</span>
                        <span className="text-emerald-400 font-medium">+{bonusPoints} pts</span>
                    </div>
                    <div className="flex justify-between font-semibold text-sm text-[#EDD1B0] pt-1 border-t border-neutral-800/60">
                        <span>Total Score:</span>
                        <span>{earnedPoints} / {maxPoints}</span>
                    </div>
                </div>
                <div className="rounded-xl border border-[#EDD1B0]/20 bg-[#121212] p-4">
                    <p className="text-xs uppercase font-bold text-[#EDD1B0] tracking-wider mb-1">
                        Confidence Score
                    </p>
                    <p className="text-sm text-neutral-400">
                        Before: <span className="line-through text-neutral-500">{prevProficiency}%</span>
                    </p>
                    <p className="text-sm text-neutral-400">
                        Now: <span className="font-semibold text-emerald-400 mt-1">{nowProficiency}%</span>
                    </p>
                </div>
            </div>
            <div className="grid grid-cols-1 gap-6 pt-6 border-t border-neutral-800">
                <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
                        Correct Answers
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {correctQIds.map((qid) => (
                            <button
                                key={qid}
                                type="button"
                                onClick={() => onSelectQuestion(qid)}
                                className="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition">
                                <span>Q{qid}</span>
                                <ChevronRightIcon className="h-4 w-4" />
                            </button>
                        ))}
                    </div>
                </div>
                <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-red-400">
                        Incorrect answers
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {incorrectQIds.map((qid) => (
                            <button
                                key={qid}
                                type="button"
                                onClick={() => onSelectQuestion(qid)}
                                className="flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20 transition">
                                <span>Q{qid}</span>
                                <ChevronRightIcon className="h-4 w-4" />
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}