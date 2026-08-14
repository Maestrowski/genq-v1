"use client";

import type { Question } from "@/src/types/assessment";
interface SingleChoiceQuestionProps {
    question: Question;
    selectedAnswer: string;
    onSelect: (answerId: string) => void;
    isRevealed: boolean;
}
export function SingleChoiceQuestion({ question, selectedAnswer, onSelect, isRevealed }: SingleChoiceQuestionProps) {
    const rawTarget = String(question.correctAnswers || "").trim().toLowerCase();
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            {question.choices?.map((choice) => {
                const isSelected = selectedAnswer === choice.id || selectedAnswer === choice.text;

                const choiceText = (choice.text || "").trim().toLowerCase();
                const choiceLabel = (choice.label || "").trim().toLowerCase();
                const isCorrect =
                    rawTarget === choiceText ||
                    rawTarget === choiceLabel ||
                    rawTarget === `option ${choiceLabel}` ||
                    rawTarget.startsWith(`${choiceLabel})`);
                let borderBgClass = "border-[#EDD1B0]/40 bg-[#1A1A1A] text-[#F8F9FA] hover:border-[#EDD1B0]";
                if (isRevealed) {
                    if (isCorrect) {
                        borderBgClass = "border-emerald-500 bg-emerald-500/10 text-emerald-300 font-semibold";
                    } else if (isSelected && !isCorrect) {
                        borderBgClass = "border-red-500 bg-red-500/10 text-red-300 font-semibold";
                    } else {
                        borderBgClass = "border-neutral-800 bg-[#121212] text-neutral-500";
                    }
                } else if (isSelected) {
                    borderBgClass = "border-[#EDD1B0] bg-[#EDD1B0] text-[#121212] font-semibold";
                }
                return (
                    <button
                        key={choice.id}
                        type="button"
                        disabled={isRevealed}
                        onClick={() => onSelect(choice.id)}
                        className={`flex items-start gap-4 rounded-xl border p-5 text-left transition-all duration-200 ${borderBgClass}`}>
                        <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-semibold text-sm ${isSelected && !isRevealed
                                ? "bg-[#121212] text-[#EDD1B0]"
                                : isRevealed && isCorrect
                                    ? "bg-emerald-500 text-[#121212]"
                                    : isRevealed && isSelected && !isCorrect
                                        ? "bg-red-500 text-white"
                                        : "bg-[#EDD1B0]/15 text-[#EDD1B0]"
                                }`}>
                            {choice.label}
                        </span>
                        <span className="text-sm pt-1 leading-snug">
                            {choice.text}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}