"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { XMarkIcon, ClockIcon, TrophyIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { createClient } from "@/src/lib/supabase/client";

interface AttemptRecord {
    id: string;
    score: number;
    total_questions: number;
    proficiency_score: number;
    created_at: string;
}

interface AttemptHistoryModalProps {
    courseId: string;
    testId: string;
    testTitle: string;
    onClose: () => void;
}

export function AttemptHistoryModal({ courseId, testId, testTitle, onClose, }: AttemptHistoryModalProps) {
    const router = useRouter();
    const supabase = createClient();
    const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const fetchAttempts = async () => {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                const { data } = await supabase
                    .from("user_quiz_results")
                    .select("*")
                    .eq("quiz_id", testId)
                    .eq("user_id", user.id)
                    .order("created_at", { ascending: false });
                if (data) {
                    setAttempts(data);
                }
            }
            setLoading(false);
        };
        fetchAttempts();
    }, [testId]);

    const bestScore = attempts.reduce((max, a) => (a.proficiency_score > max
        ? a.proficiency_score : max), 0);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl border border-[#EDD1B0]/40 bg-[#161616] p-6 shadow-2xl">
                <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
                    <div>
                        <h3 className="text-lg font-bold text-[#F8F9FA]">
                            {testTitle} - History
                        </h3>
                        <p className="text-xs text-neutral-400">
                            View your past attempts and progress
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white transition">
                        <XMarkIcon className="h-5 w-5" />
                    </button>
                </div>
                {/* Best Score */}
                {attempts.length > 0 && (
                    <div className="mt-4 flex items-center justify-between rounded-xl border border-[#EDD1B0]/30 bg-[#EDD1B0]/10 p-3 text-xs">
                        <div className="flex items-center gap-2 text-[#EDD1B0]">
                            <TrophyIcon className="h-5 w-5" />
                            <span className="font-semibold">Best Proficiency Score:</span>
                        </div>
                        <span className="font-bold text-[#EDD1B0] text-sm">{bestScore}%</span>
                    </div>
                )}
                {/* Attempts List */}
                <div className="mt-4 max-h-[320px] overflow-y-auto pr-1 flex flex-col gap-3">
                    {loading ? (
                        <div className="py-8 text-center text-xs text-[#EDD1B0]">
                            Loading attempts...
                        </div>
                    ) : attempts.length === 0 ? (
                        <div className="py-8 text-center text-xs text-neutral-500">
                            No past attempts recorded yet.
                        </div>
                    ) : (
                        attempts.map((attempt, index) => {
                            const isBest = attempt.proficiency_score === bestScore;
                            const attemptNumber = attempts.length - index;
                            return (
                                <div
                                    key={attempt.id}
                                    className="flex items-center justify-between rounded-xl border border-neutral-800 bg-[#1A1A1A] p-4 text-xs transition hover:border-[#EDD1B0]/40">
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-[#F8F9FA]">
                                                Attempt #{attemptNumber}
                                            </span>
                                            {isBest && (
                                                <span className="rounded-full bg-[#EDD1B0]/20 px-2 py-0.5 text-[10px] font-bold text-[#EDD1B0]">
                                                    Best Score
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-neutral-400 text-[11px]">
                                            <ClockIcon className="h-3.5 w-3.5" />
                                            <span>
                                                {new Date(attempt.created_at).toLocaleDateString("en-GB", {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="text-right">
                                            <p className="font-bold text-sm text-[#EDD1B0]">
                                                {attempt.score} / {attempt.total_questions} pts
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onClose();
                                                router.push(`/quiz/${courseId}/review/${testId}`);
                                            }}
                                            className="flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs text-neutral-200 hover:bg-[#EDD1B0] hover:text-[#121212] transition">
                                            <span>Review</span>
                                            <ArrowRightIcon className="h-3 w-3" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}