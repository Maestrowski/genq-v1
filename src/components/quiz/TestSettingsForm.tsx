"use client";

import { useState } from "react";
import type { QuizSettings } from "@/src/types/course";

interface TestSettingsFormProps {
    onGenerate: (settings: QuizSettings) => void;
    onCancel?: () => void;
}

export function TestSettingsForm({ onGenerate, onCancel }: TestSettingsFormProps) {
    const [numberOfQuestions, setNumberOfQuestions] = useState<number>(10);
    const [timer, setTimer] = useState<"Off" | "60 minutes" | "Custom">("Off");
    const [customMinutes, setCustomMinutes] = useState<number>(30);
    const [selectedFormats, setSelectedFormats] = useState<string[]>(["Single choice"]);
    const [reviewMode, setReviewMode] = useState<"Review in the end" | "Review after each question">("Review after each question");

    const formatOptions = [
        "Single choice",
        "Multiple choice",
        "Fill in the blanks",
        "True/False",
        "Ranking",
    ];

    const toggleFormat = (fmt: string) => {
        setSelectedFormats((prev) =>
            prev.includes(fmt) ? prev.filter((f) => f !== fmt) : [...prev, fmt]);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onGenerate({
            numberOfQuestions,
            timer: timer === "Custom" ? (`${customMinutes} minutes` as any) : timer,
            formats: selectedFormats,
            reviewMode,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto rounded-2xl border border-[#EDD1B0]/30 bg-[#1A1A1A] p-5 sm:p-6 shadow-2xl">
            <h2 className="text-center text-2xl font-semibold text-[#F8F9FA] mb-4">
                New Test
            </h2>
            {/* Number of Questions */}
            <div className="mb-4 text-center">
                <label className="block text-sm font-medium text-[#F8F9FA]/80 mb-1.5">
                    Number of Questions
                </label>
                <input
                    type="number"
                    min={1}
                    max={50}
                    value={numberOfQuestions}
                    onChange={(e) => setNumberOfQuestions(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-32 mx-auto text-center rounded-xl border border-[#EDD1B0]/40 bg-[#121212] py-1.5 px-3 text-lg text-[#F8F9FA] focus:border-[#EDD1B0] focus:outline-none" />
            </div>
            {/*Timer*/}
            <div className="mb-6 text-center">
                <span className="block text-sm font-medium text-[#F8F9FA]/80 mb-1.5">
                    Timer
                </span>
                <div className="flex flex-wrap items-center justify-center gap-3">
                    {(["Off", "60 minutes", "Custom"] as const).map((tOption) => {
                        const isSelected = timer === tOption;
                        return (
                            <button
                                key={tOption}
                                type="button"
                                onClick={() => setTimer(tOption)}
                                className={`rounded-full px-5 py-1.5 text-sm transition font-medium ${isSelected
                                    ? "bg-[#EDD1B0] text-[#121212] font-semibold"
                                    : "bg-[#121212] border border-neutral-700 text-[#F8F9FA] hover:border-[#EDD1B0]"}`}>
                                {tOption}
                            </button>
                        );
                    })}
                </div>
                {/*Custom minutes setting*/}
                {timer === "Custom" && (
                    <div className="mt-4 flex items-center justify-center gap-2">
                        <input
                            type="number"
                            min={1}
                            max={999}
                            value={customMinutes}
                            onChange={(e) => setCustomMinutes(Math.max(1, parseInt(e.target.value) || 1))}
                            className="w-24 text-center rounded-xl border border-[#EDD1B0]/40 bg-[#121212] py-1.5 px-3 text-sm text-[#F8F9FA] focus:border-[#EDD1B0] focus:outline-none" />
                        <span className="text-xs text-[#F8F9FA]/80 ml-2">minutes</span>
                    </div>
                )}
            </div>
            {/* Question Format */}
            <div className="mb-6 text-center">
                <span className="block text-sm font-medium text-[#F8F9FA]/80 mb-3">
                    Format
                </span>
                <div className="flex flex-wrap justify-center gap-2.5 max-w-lg mx-auto">
                    {formatOptions.map((fmt) => {
                        const isSelected = selectedFormats.includes(fmt);
                        return (
                            <button
                                key={fmt}
                                type="button"
                                onClick={() => toggleFormat(fmt)}
                                className={`rounded-full px-4 py-2 text-sm transition font-medium ${isSelected
                                    ? "bg-[#EDD1B0] text-[#121212] font-semibold"
                                    : "bg-[#121212] border border-neutral-700 text-[#F8F9FA] hover:border-[#EDD1B0]"
                                    }`}
                            >
                                {fmt}
                            </button>
                        );
                    })}
                </div>
            </div>
            {/*Review Mode*/}
            <div className="mb-6 text-center">
                <div className="flex flex-wrap justify-center gap-3">
                    {(["Review in the end", "Review after each question"] as const).map((mode) => {
                        const isSelected = reviewMode === mode;
                        return (
                            <button
                                key={mode}
                                type="button"
                                onClick={() => setReviewMode(mode)}
                                className={`rounded-full px-4 py-2 text-xs sm:text-sm transition font-medium ${isSelected
                                    ? "bg-[#EDD1B0] text-[#121212] font-semibold"
                                    : "bg-[#121212] border border-[#EDD1B0] text-[#F8F9FA] hover:border-[#EDD1B0]"
                                    }`}>
                                {mode}
                            </button>
                        );
                    })}
                </div>
            </div>
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="w-full sm:w-auto rounded-full border border-neutral-700 bg-transparent px-6 py-3 text-sm text-[F8F9FA] hover:bg-neutral-800 transition">
                        Cancel
                    </button>
                )}
                <button
                    type="submit"
                    className="w-full sm:w-auto rounded-full bg-[#AEFF8C] px-8 py-2.5 text-sm font-semibold text-[#121212] shadow-lg transition hover:bg-[#AEFF8C]/90 hover:scale-[1.02]">
                    Generate Quiz
                </button>
            </div>
        </form>
    );
}