"use client";

import type { ExistingTest } from "@/src/types/course";

interface ExistingTestCardProps {
    test: ExistingTest;
    onStartQuiz?: (id: string) => void;
    onViewLastQuiz?: (id: string) => void;
    onRetake?: (id: string) => void;
}

export function ExistingTestCard({ test, onStartQuiz, onViewLastQuiz, onRetake }: ExistingTestCardProps) {
    return (
        <div className="flex w-full min-h-[160px] flex-col justify-between rounded-xl border border-[#EDD1B0]/40 bg-[#1A1A1A] p-5 transition hover:border-[#EDD1B0]">
            <div>
                <h4 className="text-lg font-medium text-[#F9F8FA]">
                    {test.title}
                </h4>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2">
                {test.isCompleted ? (
                    <>
                        <button
                            type="button"
                            onClick={() => onViewLastQuiz?.(test.id)}
                            className="flex-1 rounded-full border border-[#EDD1B0]/6- bg-transparent py-2 text-xs text-[#F9F8FA] transition hover:bg-[#EDD1B0]/20">
                            View Last Quiz
                        </button>
                        <button
                            type="button"
                            onClick={() => onRetake?.(test.id)}
                            className="flex-1 rounded-full border border-[#EDD1B0] bg-transparent py-1.5 text-xs text-[#F8F9FA] transition hover:bg-[#EDD1B0]/20">
                            Retake Quiz
                        </button>
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={() => onStartQuiz?.(test.id)}
                        className="flex-1 rounded-full border border-[#EDD1B0] bg-transparent py-1.5 text-xs text-[#F8F9FA] transition hover:bg-[#EDD1B0]/20">
                        Start Quiz
                    </button>
                )}
            </div>
        </div>
    )
}