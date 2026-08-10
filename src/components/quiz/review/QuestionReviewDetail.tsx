"use client";

import type { Question } from "@/src/types/assessment";
import { SingleChoiceQuestion } from "../assessment/SingleChoiceQuestion";
import { MultipleChoiceQuestion } from "../assessment/MultipleChoiceQuestion";
import { FillBlankQuestion } from "../assessment/FillBlankQuestion";
import { RankingQuestion } from "../assessment/RankingQuestion";

interface QuestionReviewDetailProps {
    question: Question;
    userAnswer: any;
    onExplain: () => void;
    onPrevQuestion: () => void;
    onNextQuestion: () => void;
    onBackToOverview: () => void;
}

export function QuestionReviewDetail({ question, userAnswer, onExplain, onPrevQuestion, onNextQuestion, onBackToOverview, }: QuestionReviewDetailProps) {
    return (
        <div className="rounded-2xl border border-[#EDD1B0]/30 bg-[#161616] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-[#EDD1B0]">
                    Question {question.id}
                </h3>
                <button
                    type="button"
                    onClick={onBackToOverview}
                    className="text-xs text-neutral-400 hover:text-white underline">
                    Back to Overview
                </button>
            </div>
            <p className="text-base sm:text-lg font-medium text-[#F8F9FA] leading-relaxed mb-6">
                {question.questionText}
            </p>
            {question.type === "single" && (
                <SingleChoiceQuestion
                    question={question}
                    selectedAnswer={userAnswer}
                    onSelect={() => { }}
                    isRevealed={true} />
            )}
            {question.type === "multiple" && (
                <MultipleChoiceQuestion
                    question={question}
                    selectedAnswer={userAnswer}
                    onToggle={() => { }}
                    isRevealed={true} />
            )}
            {question.type === "blank" && (
                <FillBlankQuestion
                    question={question}
                    userAnswer={userAnswer}
                    onChange={() => { }}
                    isRevealed={true} />
            )}
            {question.type === "true_false" && (
                <SingleChoiceQuestion
                    question={question}
                    selectedAnswer={userAnswer}
                    onSelect={() => { }}
                    isRevealed={true} />
            )}
            {question.type === "ranking" && (
                <RankingQuestion
                    question={question}
                    rankedItems={userAnswer}
                    onReorder={() => { }}
                    isRevealed={true} />
            )}
            <div className="mt-10 flex items-center justify-between">
                <button
                    type="button"
                    onClick={onExplain}
                    className="flex items-center gap-2 rounded-full border border-[#EDD1B0] bg-[#EDD1B0]/10 px-6 py-2.5 text-xs font-semibold text-[#EDD1B0] transition hover:bg-[#EDD1B0] hover:text-[#121212]">
                    <span>Explain to me</span>
                </button>
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        disabled={question.id === 1}
                        onClick={onPrevQuestion}
                        className="rounded-full bg-[#EDD1B0] px-6 py-2.5 text-xs font-semibold text-[#121212] transition hover:bg[#E4C29C]">
                        Previous Question
                    </button>
                    <button
                        type="button"
                        onClick={onNextQuestion}
                        className="rounded-full bg-[#EDD1B0] px-6 py-2.5 text-xs font-semibold text-[#121212] transition hover:bg[#E4C29C]">
                        Next Question
                    </button>
                </div>
            </div>
        </div>
    )
}