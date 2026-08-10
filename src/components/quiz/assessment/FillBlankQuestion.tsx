"use client";

import type { Question } from "@/src/types/assessment";

interface FillBlankQuestionProps {
    question: Question;
    userAnswer: string;
    onChange: (text: string) => void;
    onSubmit?: () => void;
    isRevealed: boolean;
}

export function FillBlankQuestion({ question, userAnswer, onChange, onSubmit, isRevealed }: FillBlankQuestionProps) {

    const correctAnswer = typeof question.correctAnswers === "string"
        ? question.correctAnswers
        : String(question.correctAnswers || "");
    const safeAnswer = typeof userAnswer === "string"
        ? userAnswer
        : "";
    const isCorrect = safeAnswer.trim().toUpperCase() === correctAnswer.trim().toUpperCase();
    const expectedLength = correctAnswer.length;

    return (
        <div className="mt-8 flex flex-col items-center justify-center max-w-lg mx-auto text-center">
            {/* Hangman / Blank slots preview */}
            <div className="mb-6 flex justify-center gap-2">
                {Array.from({ length: expectedLength }).map((_, idx) => {
                    const char = userAnswer[idx] || "";
                    return (
                        <div
                            key={idx}
                            className={`flex h-12 w-10 items-center justify-center rounded-lg border-2 text-xl font-bold uppercase transition-all ${isRevealed
                                ? isCorrect
                                    ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                                    : "border-red-500 bg-red-500/20 text-red-300"
                                : char
                                    ? "border-[#EDD1B0] bg-[#EDD1B0]/20 text-[#EDD1B0]"
                                    : "border-neutral-700 bg-[#1A1A1A] text-neutral-500"
                                }`}>
                            {char}
                        </div>
                    );
                })}
            </div>
            <p className="text-xs text-neutral-400 mb-3">
                Type your answer ({expectedLength} characters):
            </p>
            <input
                type="text"
                disabled={isRevealed}
                maxLength={expectedLength}
                value={userAnswer}
                onChange={(e) => onChange(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                    if (e.key === "Enter" && onSubmit) {
                        e.preventDefault();
                        onSubmit();
                    }
                }}
                placeholder="Enter answer..."
                className={`w-full rounded-lg border-2 p-3 text-center text-xl font-bold uppercase outline-none transition-all ${isRevealed
                    ? isCorrect
                        ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                        : "border-red-500 bg-red-500/20 text-red-300"
                    : "border-[#EDD1B0]/50 bg-[#1A1A1A] text-[#EDD1B0] focus:border-[#EDD1B0] focus:ring-1 focus:ring-[#EDD1B0]"
                    }`}
            />
            {isRevealed && !isCorrect && (
                <div className="mt-4 text-xs font-semibold text-emerald-400">
                    Correct Answer: {correctAnswer}
                </div>
            )}
        </div>
    );
}